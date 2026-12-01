package com.opportunitylab;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import tools.jackson.databind.json.JsonMapper;

class ProblemJournalTests {
    private static final String RATINGS = """
            {"severity":1,"frequency":2,"willingnessToPay":3,"dissatisfaction":4,"score":99}
            """;

    @TempDir
    Path directory;

    private Path file;
    private ProblemJournal journal;
    private MockMvc api;

    @BeforeEach
    void setUp() {
        file = directory.resolve("data/problems.json");
        journal = newJournal();
        api = apiFor(journal);
    }

    @Test
    void aNewInstanceListsBothSavesNewestFirst() throws Exception {
        api.perform(get("/api/problems"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
        api.perform(post("/api/problems").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\" Late buses \",\"description\":\" No real-time updates. \"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Late buses"))
                .andExpect(jsonPath("$.description").value("No real-time updates."));
        api.perform(post("/api/problems").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Bike parking\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.description").value(""));

        apiFor(newJournal()).perform(get("/api/problems"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].title").value("Bike parking"))
                .andExpect(jsonPath("$[1].title").value("Late buses"));
    }

    @Test
    void rejectsMissingBlankAndNonstringTitlesWithoutSaving() throws Exception {
        for (String body : List.of("{}", "{\"title\":null}", "{\"title\":42}", "{\"title\":\" \\t\\n\\u00a0\\ufeff \"}")) {
            api.perform(post("/api/problems").contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isBadRequest());
        }
        assertEquals(List.of(), journal.list());
    }

    @Test
    void retriesWithTheSameKeyReturnTheOriginalEntry() throws Exception {
        String id = UUID.randomUUID().toString();
        String body = "{\"title\":\"Late buses\"}";
        for (MockMvc client : List.of(api, apiFor(newJournal()))) {
            client.perform(post("/api/problems").contentType(MediaType.APPLICATION_JSON)
                            .header("Idempotency-Key", id).content(body))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.id").value(id));
        }
        api.perform(post("/api/problems").contentType(MediaType.APPLICATION_JSON)
                        .header("Idempotency-Key", id).content("{\"title\":\"Another problem\"}"))
                .andExpect(status().isConflict());
        assertEquals(List.of("Late buses"), journal.list().stream().map(Problem::title).toList());
    }

    @Test
    void repeatedLegacyImportsPreserveOriginalIdsTimestampsAndOrder() throws Exception {
        String body = """
                [
                  {"id":"a","title":"Older","description":"","createdAt":10},
                  {"id":"b","title":"Newer","description":"Old note","createdAt":10}
                ]
                """;
        for (MockMvc client : List.of(api, apiFor(newJournal()))) {
            client.perform(post("/api/problems/import").contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.length()").value(2))
                    .andExpect(jsonPath("$[0].id").value("b"))
                    .andExpect(jsonPath("$[0].createdAt").value(10))
                    .andExpect(jsonPath("$[1].id").value("a"));
        }
        assertEquals("Old note", newJournal().list().getFirst().description());
    }

    @Test
    void createsAndUpdatesAnAssessmentOnAnExistingProblemAcrossJournalInstances() throws Exception {
        String id = "old/id + #?";
        String legacy = """
                [
                  {"id":"old/id + #?","title":"Late buses","description":"Old note","createdAt":10},
                  {"id":"other","title":"Bike parking","description":"","createdAt":11}
                ]
                """;
        Files.createDirectories(file.getParent());
        Files.writeString(file, legacy);
        api.perform(get("/api/problems"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[1].assessment").doesNotHaveJsonPath());
        api.perform(put("/api/problems/assessment").queryParam("problemId", id)
                        .contentType(MediaType.APPLICATION_JSON).content(RATINGS))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.severity").value(1))
                .andExpect(jsonPath("$.score").value(10));

        MockMvc restarted = apiFor(newJournal());
        restarted.perform(post("/api/problems/import").contentType(MediaType.APPLICATION_JSON).content(legacy))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[1].assessment.score").value(10));
        String revised = """
                {"severity":5,"frequency":5,"willingnessToPay":5,"dissatisfaction":5}
                """;
        for (int attempt = 0; attempt < 2; attempt++) {
            restarted.perform(put("/api/problems/assessment").queryParam("problemId", id)
                            .contentType(MediaType.APPLICATION_JSON).content(revised))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.score").value(20));
        }

        apiFor(newJournal()).perform(get("/api/problems"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value("other"))
                .andExpect(jsonPath("$[0].assessment").doesNotHaveJsonPath())
                .andExpect(jsonPath("$[1].id").value(id))
                .andExpect(jsonPath("$[1].createdAt").value(10))
                .andExpect(jsonPath("$[1].title").value("Late buses"))
                .andExpect(jsonPath("$[1].description").value("Old note"))
                .andExpect(jsonPath("$[1].assessment.score").value(20));
        assertEquals(new ProblemAssessment(5, 5, 5, 5), newJournal().list().getLast().assessment());
    }

    @Test
    void rejectsInvalidRatingsAndMissingProblemsWithoutChangingSavedData() throws Exception {
        journal.create("one", "Late buses", "").orElseThrow();
        var original = new ProblemAssessment(1, 2, 3, 4);
        journal.saveAssessment("one", original).orElseThrow();

        for (String invalid : List.of("0", "6", "2.5", "2.0", "\"2\"", "true", "null", "4294967298")) {
            String body = RATINGS.replace("\"frequency\":2", "\"frequency\":" + invalid);
            api.perform(put("/api/problems/assessment").queryParam("problemId", "one")
                            .contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isBadRequest());
        }
        api.perform(put("/api/problems/assessment").queryParam("problemId", "one")
                        .contentType(MediaType.APPLICATION_JSON).content(RATINGS.replace("\"dissatisfaction\":4,", "")))
                .andExpect(status().isBadRequest());
        api.perform(put("/api/problems/assessment").queryParam("problemId", "unknown")
                        .contentType(MediaType.APPLICATION_JSON).content(RATINGS))
                .andExpect(status().isNotFound());

        assertEquals(List.of(original), newJournal().list().stream().map(Problem::assessment).toList());
    }

    @Test
    void failedSaveCanBeRetriedAfterTheStoragePathIsFixed() throws IOException {
        Path parent = file.getParent();
        Files.createFile(parent);
        assertThrows(IOException.class, () -> journal.create("one", "Late buses", ""));
        assertEquals(0, Files.size(parent));

        Files.delete(parent);
        Files.createDirectory(parent);
        var saved = journal.create("one", "Late buses", "").orElseThrow();
        assertEquals(List.of(saved), newJournal().list());
    }

    @Test
    void concurrentSavesAllPersistInStrictNewestFirstOrder() throws Exception {
        try (var executor = Executors.newFixedThreadPool(4)) {
            var writes = IntStream.range(0, 12)
                    .mapToObj(index -> executor.submit(() -> journal.create("id-" + index, "Problem " + index, "")))
                    .toList();
            for (var write : writes) {
                write.get().orElseThrow();
            }
        }

        List<Problem> saved = newJournal().list();
        assertEquals(12, saved.stream().map(Problem::id).distinct().count());
        List<Long> timestamps = saved.stream().map(Problem::createdAt).toList();
        assertEquals(timestamps.stream().distinct().sorted(java.util.Comparator.reverseOrder()).toList(), timestamps);
    }

    private ProblemJournal newJournal() {
        return new ProblemJournal(file.toString(), new JsonMapper());
    }

    private static MockMvc apiFor(ProblemJournal journal) {
        return MockMvcBuilders.standaloneSetup(new ProblemController(journal)).build();
    }
}
