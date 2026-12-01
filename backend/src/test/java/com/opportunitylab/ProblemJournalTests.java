package com.opportunitylab;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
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
