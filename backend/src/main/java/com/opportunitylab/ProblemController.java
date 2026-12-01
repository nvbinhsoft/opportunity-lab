package com.opportunitylab;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/problems")
class ProblemController {
    private final ProblemJournal journal;

    ProblemController(ProblemJournal journal) {
        this.journal = journal;
    }

    @GetMapping
    List<Problem> list() throws IOException {
        return journal.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Problem create(@RequestBody JsonNode request,
                   @RequestHeader(value = "Idempotency-Key", required = false) UUID requestId) throws IOException {
        String title = trim(requiredText(request, "title"));
        if (title.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a problem title.");
        }
        String description = request.path("description").isMissingNode()
                ? "" : trim(requiredText(request, "description"));
        String id = (requestId == null ? UUID.randomUUID() : requestId).toString();

        return journal.create(id, title, description)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "This save key is already in use."));
    }

    @PostMapping("/import")
    List<Problem> importLegacy(@RequestBody JsonNode request) throws IOException {
        if (!request.isArray()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Expected a list of problems.");
        }
        var problems = new ArrayList<Problem>();
        for (var item : request) {
            String id = requiredText(item, "id");
            String title = requiredText(item, "title");
            String description = requiredText(item, "description");
            JsonNode createdAt = item.path("createdAt");
            if (trim(id).isEmpty() || trim(title).isEmpty()
                    || !createdAt.isIntegralNumber() || !createdAt.canConvertToLong()
                    || createdAt.longValue() < 0 || createdAt.longValue() > Problem.MAX_CREATED_AT) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid problem record.");
            }
            problems.add(new Problem(id, title, description, createdAt.longValue()));
        }
        return journal.importLegacy(problems);
    }

    @PutMapping("/assessment")
    ProblemAssessment saveAssessment(@RequestParam("problemId") String problemId, @RequestBody JsonNode request)
            throws IOException {
        var assessment = new ProblemAssessment(
                requiredRating(request, "severity"), requiredRating(request, "frequency"),
                requiredRating(request, "willingnessToPay"), requiredRating(request, "dissatisfaction"));
        return journal.saveAssessment(problemId, assessment)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Problem not found."));
    }

    private static int requiredRating(JsonNode request, String field) {
        JsonNode value = request.path(field);
        if (!value.isIntegralNumber() || !value.canConvertToInt()
                || value.intValue() < ProblemAssessment.MIN_RATING || value.intValue() > ProblemAssessment.MAX_RATING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, field + " must be an integer from 1 to 5.");
        }
        return value.intValue();
    }

    private static String requiredText(JsonNode request, String field) {
        JsonNode value = request.path(field);
        if (!value.isString()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, field + " must be a string.");
        }
        return value.asString();
    }

    private static String trim(String value) {
        int start = 0;
        int end = value.length();
        while (start < end && isTrimWhitespace(value.charAt(start))) {
            start++;
        }
        while (end > start && isTrimWhitespace(value.charAt(end - 1))) {
            end--;
        }
        return value.substring(start, end);
    }

    private static boolean isTrimWhitespace(char character) {
        // Match the browser's String.trim(), including nonbreaking spaces and the BOM.
        return Character.isSpaceChar(character) || (character >= '\t' && character <= '\r') || character == '\uFEFF';
    }
}
