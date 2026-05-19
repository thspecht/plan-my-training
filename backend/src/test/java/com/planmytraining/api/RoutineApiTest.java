package com.planmytraining.api;

import com.planmytraining.dto.AddExerciseToRoutineDto;
import com.planmytraining.dto.CreateExerciseDto;
import com.planmytraining.dto.CreateRoutineDto;
import com.planmytraining.dto.ExerciseDto;
import com.planmytraining.dto.MuscleGroupRatingDto;
import com.planmytraining.dto.RoutineDto;
import com.planmytraining.model.Effectiveness;
import com.planmytraining.model.Equipment;
import com.planmytraining.model.MuscleGroup;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class RoutineApiTest {

    @Autowired
    private TestRestTemplate rest;

    @Test
    void createRoutine_returnsCreatedRoutine() {
        CreateRoutineDto dto = new CreateRoutineDto("Push Day");

        ResponseEntity<RoutineDto> response = rest.postForEntity("/api/routines", dto, RoutineDto.class);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        RoutineDto created = response.getBody();
        assertNotNull(created);
        assertNotNull(created.id());
        assertEquals("Push Day", created.name());
        assertTrue(created.exercises().isEmpty());
    }

    @Test
    void createRoutine_blankName_returnsBadRequest() {
        CreateRoutineDto dto = new CreateRoutineDto("");

        ResponseEntity<String> response = rest.postForEntity("/api/routines", dto, String.class);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
    }

    @Test
    void getRoutineById_returnsRoutine() {
        RoutineDto created = createRoutine("Pull Day");

        ResponseEntity<RoutineDto> response = rest.getForEntity("/api/routines/" + created.id(), RoutineDto.class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Pull Day", response.getBody().name());
    }

    @Test
    void getRoutines_returnsList() {
        createRoutine("Leg Day A");

        ResponseEntity<RoutineDto[]> response = rest.getForEntity("/api/routines", RoutineDto[].class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(response.getBody().length >= 1);
    }

    @Test
    void addExerciseToRoutine_returnsUpdatedRoutine() {
        ExerciseDto exercise = createExercise("Test Bench Press");
        RoutineDto routine = createRoutine("Test Push");

        AddExerciseToRoutineDto dto = new AddExerciseToRoutineDto(exercise.id(), 4, 8);
        ResponseEntity<RoutineDto> response = rest.postForEntity(
                "/api/routines/" + routine.id() + "/exercises", dto, RoutineDto.class);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        RoutineDto updated = response.getBody();
        assertEquals(1, updated.exercises().size());
        assertEquals(exercise.id(), updated.exercises().get(0).exerciseId());
        assertEquals(4, updated.exercises().get(0).sets());
        assertEquals(8, updated.exercises().get(0).reps());
    }

    @Test
    void addExerciseToRoutine_invalidSets_returnsBadRequest() {
        ExerciseDto exercise = createExercise("Validation Exercise");
        RoutineDto routine = createRoutine("Validation Routine");

        AddExerciseToRoutineDto dto = new AddExerciseToRoutineDto(exercise.id(), 0, 8);
        ResponseEntity<String> response = rest.postForEntity(
                "/api/routines/" + routine.id() + "/exercises", dto, String.class);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
    }

    @Test
    void removeExerciseFromRoutine_removesIt() {
        ExerciseDto exercise = createExercise("Remove Test Exercise");
        RoutineDto routine = createRoutine("Remove Test Routine");

        AddExerciseToRoutineDto addDto = new AddExerciseToRoutineDto(exercise.id(), 3, 10);
        rest.postForEntity("/api/routines/" + routine.id() + "/exercises", addDto, RoutineDto.class);

        rest.delete("/api/routines/" + routine.id() + "/exercises/" + exercise.id());

        ResponseEntity<RoutineDto> response = rest.getForEntity("/api/routines/" + routine.id(), RoutineDto.class);
        assertTrue(response.getBody().exercises().isEmpty());
    }

    @Test
    void deleteRoutine_removesIt() {
        RoutineDto routine = createRoutine("Delete Me");

        rest.delete("/api/routines/" + routine.id());

        ResponseEntity<String> response = rest.getForEntity("/api/routines/" + routine.id(), String.class);
        assertTrue(response.getStatusCode().is4xxClientError() || response.getStatusCode().is5xxServerError());
    }

    private RoutineDto createRoutine(String name) {
        return rest.postForEntity("/api/routines", new CreateRoutineDto(name), RoutineDto.class).getBody();
    }

    private ExerciseDto createExercise(String name) {
        CreateExerciseDto dto = new CreateExerciseDto(
                name,
                Equipment.BARBELL,
                List.of(new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL))
        );
        return rest.postForEntity("/api/exercises", dto, ExerciseDto.class).getBody();
    }
}
