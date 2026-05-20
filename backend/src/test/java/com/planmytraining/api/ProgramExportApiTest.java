package com.planmytraining.api;

import com.planmytraining.dto.AddExerciseToRoutineDto;
import com.planmytraining.dto.CreateExerciseDto;
import com.planmytraining.dto.CreateProgramDto;
import com.planmytraining.dto.CreateRoutineDto;
import com.planmytraining.dto.ExerciseDto;
import com.planmytraining.dto.MuscleGroupRatingDto;
import com.planmytraining.dto.ProgramDto;
import com.planmytraining.dto.ProgramExportDto;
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
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ProgramExportApiTest {

    @Autowired
    private TestRestTemplate rest;

    @Test
    void exportProgram_returnsFullStructure() {
        ProgramDto program = createProgramWithExercises();

        ResponseEntity<ProgramExportDto> response = rest.getForEntity(
                "/api/programs/" + program.id() + "/export", ProgramExportDto.class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        ProgramExportDto export = response.getBody();
        assertNotNull(export);
        assertEquals(program.name(), export.programName());
        assertEquals(3, export.trainingDaysPerWeek());
        assertNotNull(export.routines());
        assertFalse(export.routines().isEmpty());
    }

    @Test
    void exportProgram_includesExerciseDetails() {
        ProgramDto program = createProgramWithExercises();

        ResponseEntity<ProgramExportDto> response = rest.getForEntity(
                "/api/programs/" + program.id() + "/export", ProgramExportDto.class);

        ProgramExportDto export = response.getBody();
        assertNotNull(export);
        assertTrue(export.routines().stream()
                .allMatch(r -> r.exercises() != null && !r.exercises().isEmpty()));
        assertTrue(export.routines().stream()
                .flatMap(r -> r.exercises().stream())
                .allMatch(e -> e.name() != null && e.sets() > 0 && e.reps() > 0));
    }

    @Test
    void exportProgram_includesVolumePerRoutine() {
        ProgramDto program = createProgramWithExercises();

        ResponseEntity<ProgramExportDto> response = rest.getForEntity(
                "/api/programs/" + program.id() + "/export", ProgramExportDto.class);

        ProgramExportDto export = response.getBody();
        assertNotNull(export);
        assertTrue(export.routines().stream()
                .allMatch(r -> r.volume() != null && !r.volume().isEmpty()));
    }

    @Test
    void exportProgram_programNotFound_returnsError() {
        UUID fakeId = UUID.randomUUID();

        ResponseEntity<String> response = rest.getForEntity(
                "/api/programs/" + fakeId + "/export", String.class);

        assertTrue(response.getStatusCode().is4xxClientError() || response.getStatusCode().is5xxServerError());
    }

    @Test
    void exportProgram_emptyProgram_returnsEmptyRoutines() {
        ProgramDto program = rest.postForEntity("/api/programs",
                new CreateProgramDto("Empty Export " + UUID.randomUUID().toString().substring(0, 4), 3),
                ProgramDto.class).getBody();

        ResponseEntity<ProgramExportDto> response = rest.getForEntity(
                "/api/programs/" + program.id() + "/export", ProgramExportDto.class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        ProgramExportDto export = response.getBody();
        assertNotNull(export);
        assertTrue(export.routines().isEmpty());
    }

    private ProgramDto createProgramWithExercises() {
        ExerciseDto bench = createExercise("Export Bench " + UUID.randomUUID().toString().substring(0, 4), List.of(
                new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL),
                new MuscleGroupRatingDto(MuscleGroup.TRICEPS, Effectiveness.MEDIUM)
        ));
        ExerciseDto row = createExercise("Export Row " + UUID.randomUUID().toString().substring(0, 4), List.of(
                new MuscleGroupRatingDto(MuscleGroup.BACK, Effectiveness.FULL),
                new MuscleGroupRatingDto(MuscleGroup.BICEPS, Effectiveness.HIGH)
        ));

        RoutineDto routine = createRoutine("Export Routine " + UUID.randomUUID().toString().substring(0, 4));
        addExerciseToRoutine(routine.id(), bench.id(), 4, 8);
        addExerciseToRoutine(routine.id(), row.id(), 3, 10);

        ProgramDto program = rest.postForEntity("/api/programs",
                new CreateProgramDto("Export Program " + UUID.randomUUID().toString().substring(0, 4), 3),
                ProgramDto.class).getBody();
        rest.postForEntity("/api/programs/" + program.id() + "/routines/" + routine.id(), null, ProgramDto.class);

        return rest.getForEntity("/api/programs/" + program.id(), ProgramDto.class).getBody();
    }

    private ExerciseDto createExercise(String name, List<MuscleGroupRatingDto> muscleGroups) {
        return rest.postForEntity("/api/exercises", new CreateExerciseDto(name, Equipment.BARBELL, muscleGroups), ExerciseDto.class).getBody();
    }

    private RoutineDto createRoutine(String name) {
        return rest.postForEntity("/api/routines", new CreateRoutineDto(name), RoutineDto.class).getBody();
    }

    private void addExerciseToRoutine(UUID routineId, UUID exerciseId, int sets, int reps) {
        rest.postForEntity("/api/routines/" + routineId + "/exercises", new AddExerciseToRoutineDto(exerciseId, sets, reps), RoutineDto.class);
    }

    private void assertFalse(boolean condition) {
        org.junit.jupiter.api.Assertions.assertFalse(condition);
    }
}
