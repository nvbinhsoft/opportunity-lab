package com.opportunitylab;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.StandardOpenOption;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

@Repository
class ProblemJournal {
    private static final TypeReference<ArrayList<Problem>> PROBLEMS = new TypeReference<>() {};
    private static final Comparator<Problem> NEWEST_FIRST = Comparator.comparingLong(Problem::createdAt).reversed();

    private final Path file;
    private final JsonMapper mapper;

    ProblemJournal(@Value("${opportunity-lab.journal.path}") String path, JsonMapper mapper) {
        this.file = Path.of(path).toAbsolutePath().normalize();
        this.mapper = mapper;
    }

    synchronized List<Problem> list() throws IOException {
        return newestFirst(readProblems());
    }

    synchronized Optional<Problem> create(String id, String title, String description) throws IOException {
        var problems = readProblems();
        for (var problem : problems) {
            if (problem.id().equals(id)) {
                return Optional.of(problem)
                        .filter(existing -> existing.title().equals(title) && existing.description().equals(description));
            }
        }

        long latest = problems.stream().mapToLong(Problem::createdAt).max().orElse(-1);
        long createdAt = Math.min(Problem.MAX_CREATED_AT, Math.max(System.currentTimeMillis(), latest + 1));
        var problem = new Problem(id, title, description, createdAt);
        problems.add(problem);
        writeProblems(problems);
        return Optional.of(problem);
    }

    synchronized List<Problem> importLegacy(List<Problem> incoming) throws IOException {
        var problems = readProblems();
        var ids = new HashSet<String>();
        problems.forEach(problem -> ids.add(problem.id()));
        int originalSize = problems.size();
        for (var problem : incoming) {
            if (ids.add(problem.id())) {
                problems.add(problem);
            }
        }
        if (problems.size() != originalSize) {
            writeProblems(problems);
        }
        return newestFirst(problems);
    }

    synchronized Optional<ProblemAssessment> saveAssessment(String id, ProblemAssessment assessment) throws IOException {
        var problems = readProblems();
        for (int index = 0; index < problems.size(); index++) {
            var problem = problems.get(index);
            if (problem.id().equals(id)) {
                if (!assessment.equals(problem.assessment())) {
                    problems.set(index, new Problem(problem.id(), problem.title(), problem.description(),
                            problem.createdAt(), assessment));
                    writeProblems(problems);
                }
                return Optional.of(assessment);
            }
        }
        return Optional.empty();
    }

    private static List<Problem> newestFirst(List<Problem> problems) {
        // The stable sort keeps later insertions first when timestamps are equal.
        return problems.reversed().stream().sorted(NEWEST_FIRST).toList();
    }

    private List<Problem> readProblems() throws IOException {
        byte[] contents;
        try {
            contents = Files.readAllBytes(file);
        } catch (NoSuchFileException missing) {
            return new ArrayList<>();
        }
        return mapper.readValue(contents, PROBLEMS);
    }

    private void writeProblems(List<Problem> problems) throws IOException {
        Files.createDirectories(file.getParent());
        Path temporary = Files.createTempFile(file.getParent(), "journal-", ".tmp");
        try {
            Files.write(temporary, mapper.writeValueAsBytes(problems), StandardOpenOption.WRITE, StandardOpenOption.SYNC);
            Files.move(temporary, file, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(temporary);
        }
    }
}
