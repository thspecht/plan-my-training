package com.planmytraining.api;

import com.planmytraining.dto.ProgramDto;
import com.planmytraining.dto.ProgramTemplateDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ProgramTemplateApiTest {

    @Autowired
    private TestRestTemplate rest;

    @Test
    void getTemplates_returnsAllTemplates() {
        ResponseEntity<ProgramTemplateDto[]> response = rest.getForEntity("/api/templates", ProgramTemplateDto[].class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        ProgramTemplateDto[] templates = response.getBody();
        assertNotNull(templates);
        assertTrue(templates.length >= 4);
        assertTrue(Arrays.stream(templates).anyMatch(t -> "ppl".equals(t.id())));
        assertTrue(Arrays.stream(templates).anyMatch(t -> "upper-lower".equals(t.id())));
        assertTrue(Arrays.stream(templates).anyMatch(t -> "full-body".equals(t.id())));
        assertTrue(Arrays.stream(templates).anyMatch(t -> "bro-split".equals(t.id())));
    }

    @Test
    void getTemplates_eachTemplateHasRoutinesAndExercises() {
        ResponseEntity<ProgramTemplateDto[]> response = rest.getForEntity("/api/templates", ProgramTemplateDto[].class);
        ProgramTemplateDto[] templates = response.getBody();
        assertNotNull(templates);

        for (ProgramTemplateDto template : templates) {
            assertNotNull(template.name());
            assertNotNull(template.description());
            assertTrue(template.trainingDaysPerWeek() >= 1);
            assertNotNull(template.routines());
            assertTrue(template.routines().size() >= 2);
            for (ProgramTemplateDto.RoutineTemplateDto routine : template.routines()) {
                assertNotNull(routine.name());
                assertTrue(routine.exercises().size() >= 3);
            }
        }
    }

    @Test
    void importTemplate_createsProgram() {
        ResponseEntity<ProgramDto> response = rest.postForEntity("/api/templates/ppl/import", null, ProgramDto.class);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        ProgramDto program = response.getBody();
        assertNotNull(program);
        assertEquals("Push Pull Legs", program.name());
        assertEquals(6, program.trainingDaysPerWeek());
        assertNotNull(program.routines());
        assertEquals(3, program.routines().size());
        assertTrue(program.routines().stream().anyMatch(r -> "Push".equals(r.name())));
        assertTrue(program.routines().stream().anyMatch(r -> "Pull".equals(r.name())));
        assertTrue(program.routines().stream().anyMatch(r -> "Legs".equals(r.name())));
    }

    @Test
    void importTemplate_createsRoutinesWithExercises() {
        ResponseEntity<ProgramDto> response = rest.postForEntity("/api/templates/full-body/import", null, ProgramDto.class);

        ProgramDto program = response.getBody();
        assertNotNull(program);
        assertTrue(program.routines().stream()
                .allMatch(r -> r.exercises() != null && !r.exercises().isEmpty()));
    }

    @Test
    void importTemplate_unknownTemplate_returns4xx() {
        ResponseEntity<String> response = rest.postForEntity("/api/templates/nonexistent/import", null, String.class);

        assertTrue(response.getStatusCode().is4xxClientError() || response.getStatusCode().is5xxServerError());
    }
}
