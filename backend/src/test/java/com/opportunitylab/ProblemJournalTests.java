package com.opportunitylab;

import static java.nio.file.StandardCopyOption.ATOMIC_MOVE;
import static java.nio.file.StandardCopyOption.REPLACE_EXISTING;
import static java.util.concurrent.TimeUnit.SECONDS;
import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.CALLS_REAL_METHODS;
import static org.mockito.Mockito.mockStatic;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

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
    void validatesLegacyTimestampBoundariesAndRejectsAnEntireInvalidBatch() throws Exception {
        String legacy = """
                [
                  {"id":"first","title":"Earliest","description":"","createdAt":0},
                  {"id":"last","title":"Latest","description":"","createdAt":8640000000000000}
                ]
                """;
        api.perform(post("/api/problems/import").contentType(APPLICATION_JSON).content(legacy))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].createdAt").value(8_640_000_000_000_000L))
                .andExpect(jsonPath("$[1].createdAt").value(0));
        List<Problem> original = journal.list();

        for (String invalid : List.of("-1", "8640000000000001", "1.5", "9223372036854775808")) {
            String batch = """
                    [
                      {"id":"valid","title":"Valid entry","description":"","createdAt":10},
                      {"id":"invalid","title":"Invalid entry","description":"","createdAt":%s}
                    ]
                    """.formatted(invalid);
            api.perform(post("/api/problems/import").contentType(APPLICATION_JSON).content(batch))
                    .andExpect(status().isBadRequest());
            assertEquals(original, journal.list());
        }

        // A new entry at the upper timestamp limit still sorts ahead of the imported entry.
        api.perform(post("/api/problems").contentType(APPLICATION_JSON).content("""
                        {"title":"Newest entry"}
                        """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.createdAt").value(8_640_000_000_000_000L));
        assertEquals(List.of("Newest entry", "Latest", "Earliest"),
                newJournal().list().stream().map(Problem::title).toList());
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
                {"severity":5,"frequency":1,"willingnessToPay":3,"dissatisfaction":2}
                """;
        for (int attempt = 0; attempt < 2; attempt++) {
            restarted.perform(put("/api/problems/assessment").queryParam("problemId", id)
                            .contentType(MediaType.APPLICATION_JSON).content(revised))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.severity").value(5))
                    .andExpect(jsonPath("$.frequency").value(1))
                    .andExpect(jsonPath("$.willingnessToPay").value(3))
                    .andExpect(jsonPath("$.dissatisfaction").value(2))
                    .andExpect(jsonPath("$.score").value(11));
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
                .andExpect(jsonPath("$[1].assessment.severity").value(5))
                .andExpect(jsonPath("$[1].assessment.frequency").value(1))
                .andExpect(jsonPath("$[1].assessment.willingnessToPay").value(3))
                .andExpect(jsonPath("$[1].assessment.dissatisfaction").value(2))
                .andExpect(jsonPath("$[1].assessment.score").value(11));
    }

    @ParameterizedTest
    @ValueSource(strings = {"severity", "frequency", "willingnessToPay", "dissatisfaction"})
    void rejectsInvalidAndMissingRatingsWithoutChangingSavedData(String field) throws Exception {
        journal.create("one", "Late buses", "").orElseThrow();
        journal.saveAssessment("one", new ProblemAssessment(1, 2, 3, 4)).orElseThrow();
        List<Problem> original = journal.list();
        var mapper = new JsonMapper();
        var ratings = (ObjectNode) mapper.readTree(RATINGS);

        for (String invalid : List.of("0", "6", "2.5", "2.0", "\"2\"", "true", "null", "4294967298")) {
            ratings.set(field, mapper.readTree(invalid));
            api.perform(put("/api/problems/assessment").queryParam("problemId", "one")
                            .contentType(APPLICATION_JSON).content(mapper.writeValueAsString(ratings)))
                    .andExpect(status().isBadRequest());
            assertEquals(original, newJournal().list(), field + " with value " + invalid);
        }
        ratings.remove(field);
        api.perform(put("/api/problems/assessment").queryParam("problemId", "one")
                        .contentType(APPLICATION_JSON).content(mapper.writeValueAsString(ratings)))
                .andExpect(status().isBadRequest());
        assertEquals(original, newJournal().list(), "missing " + field);
    }

    @Test
    void rejectsAssessmentForUnknownProblemWithoutChangingSavedData() throws Exception {
        Problem original = journal.create("one", "Late buses", "").orElseThrow();
        api.perform(put("/api/problems/assessment").queryParam("problemId", "unknown")
                        .contentType(APPLICATION_JSON).content(RATINGS))
                .andExpect(status().isNotFound());
        assertEquals(List.of(original), newJournal().list());
    }

    @ParameterizedTest
    @CsvSource({"1, 4", "5, 20"})
    void acceptsTheRatingEndpointsAndComputesTheScore(int rating, int score) throws Exception {
        journal.create("one", "Late buses", "").orElseThrow();
        String ratings = """
                {"severity":%1$d,"frequency":%1$d,"willingnessToPay":%1$d,"dissatisfaction":%1$d}
                """.formatted(rating);
        api.perform(put("/api/problems/assessment").queryParam("problemId", "one")
                        .contentType(APPLICATION_JSON).content(ratings))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score").value(score));
        assertEquals(new ProblemAssessment(rating, rating, rating, rating), newJournal().list().getFirst().assessment());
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
    void failedFileReplacementPreservesExistingDataAndAllowsEachWriteToBeRetried() throws IOException {
        var originalAssessment = new ProblemAssessment(1, 2, 3, 4);
        var revisedAssessment = new ProblemAssessment(4, 3, 2, 1);
        var seeded = new Problem("existing", "Late buses", "Old note", 10);
        var newer = new Problem("other", "Bike parking", "", 11);
        var imported = new Problem("legacy", "Missing signs", "Legacy note", 1);
        journal.importLegacy(List.of(seeded, newer));
        journal.saveAssessment(seeded.id(), originalAssessment).orElseThrow();
        var older = new Problem(seeded.id(), seeded.title(), seeded.description(), seeded.createdAt(), originalAssessment);
        byte[] original = Files.readAllBytes(file);

        try (var files = mockStatic(Files.class, CALLS_REAL_METHODS)) {
            files.when(() -> Files.move(any(Path.class), eq(file), eq(ATOMIC_MOVE), eq(REPLACE_EXISTING)))
                    .thenThrow(new IOException("Simulated journal replacement failure"));

            var writes = List.<Callable<?>>of(
                    () -> journal.create("new", "New entry", ""),
                    () -> journal.importLegacy(List.of(imported)),
                    () -> journal.saveAssessment(older.id(), revisedAssessment));
            for (var write : writes) {
                var error = assertThrows(IOException.class, write::call);
                assertEquals("Simulated journal replacement failure", error.getMessage());
                assertArrayEquals(original, Files.readAllBytes(file));
                assertEquals(List.of(newer, older), newJournal().list());
                try (var contents = Files.list(file.getParent())) {
                    assertEquals(List.of(file), contents.toList());
                }
            }
        }

        var created = journal.create("new", "New entry", "").orElseThrow();
        journal.importLegacy(List.of(imported));
        journal.saveAssessment(older.id(), revisedAssessment).orElseThrow();
        var expected = List.of(created, newer,
                new Problem(older.id(), older.title(), older.description(), older.createdAt(), revisedAssessment),
                imported);
        assertEquals(expected, newJournal().list());

        assertEquals(created, journal.create("new", "New entry", "").orElseThrow());
        assertEquals(expected, journal.importLegacy(List.of(imported)));
        assertEquals(revisedAssessment, journal.saveAssessment(older.id(), revisedAssessment).orElseThrow());
        assertEquals(expected, newJournal().list());
    }

    @Test
    void concurrentSavesAllPersistInStrictNewestFirstOrder() throws Exception {
        var writes = IntStream.range(0, 12).<Callable<Problem>>mapToObj(index ->
                () -> journal.create("id-" + index, "Problem " + index, "").orElseThrow()).toList();
        List<Problem> created = runConcurrently(writes);

        List<Problem> saved = newJournal().list();
        assertEquals(12, saved.size());
        assertEquals(created.stream().map(Problem::id).sorted().toList(),
                saved.stream().map(Problem::id).sorted().toList());
        assertEquals(12, saved.stream().map(Problem::id).distinct().count());
        List<Long> timestamps = saved.stream().map(Problem::createdAt).toList();
        assertEquals(timestamps.stream().distinct().sorted(java.util.Comparator.reverseOrder()).toList(), timestamps);
    }

    @RepeatedTest(8)
    void concurrentRetriesImportsAndAssessmentEditsPreserveEveryRecord() throws Exception {
        var existing = new Problem("existing", "Late buses", "Old note", 10);
        var imported = new Problem("legacy", "Missing signs", "Legacy note", 0);
        var assessment = new ProblemAssessment(5, 1, 4, 2);
        journal.importLegacy(List.of(existing));
        journal.saveAssessment(existing.id(), new ProblemAssessment(1, 2, 3, 4)).orElseThrow();

        Callable<Problem> create = () -> journal.create("new", "Bike parking", "").orElseThrow();
        var operations = List.<Callable<Object>>of(create::call, create::call,
                () -> journal.importLegacy(List.of(existing, imported, imported)),
                () -> journal.saveAssessment(existing.id(), assessment).orElseThrow());
        var results = runConcurrently(operations);
        var created = (Problem) results.getFirst();
        assertEquals(created, results.get(1));
        assertEquals(assessment, results.get(3));

        assertEquals(List.of(created,
                new Problem(existing.id(), existing.title(), existing.description(), existing.createdAt(), assessment),
                imported), newJournal().list());
    }

    private static <T> List<T> runConcurrently(List<Callable<T>> operations) throws Exception {
        var start = new CyclicBarrier(operations.size());
        var executor = Executors.newFixedThreadPool(operations.size(), Thread.ofPlatform().daemon().factory());
        try {
            var gated = operations.stream().<Callable<T>>map(operation -> () -> {
                start.await(10, SECONDS);
                return operation.call();
            }).toList();
            var results = new ArrayList<T>(operations.size());
            for (var future : executor.invokeAll(gated, 15, SECONDS)) {
                assertFalse(future.isCancelled(), "Concurrent journal operations timed out");
                results.add(future.get());
            }
            return results;
        } finally {
            executor.shutdownNow();
            assertTrue(executor.awaitTermination(3, SECONDS), "Journal test workers did not terminate");
        }
    }

    private ProblemJournal newJournal() {
        return new ProblemJournal(file.toString(), new JsonMapper());
    }

    private static MockMvc apiFor(ProblemJournal journal) {
        return MockMvcBuilders.standaloneSetup(new ProblemController(journal)).build();
    }
}
