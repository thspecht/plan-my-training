package com.planmytraining.api;

import com.planmytraining.dto.AddExerciseToRoutineDto;
import com.planmytraining.dto.CreateExerciseDto;
import com.planmytraining.dto.CreateProgramDto;
import com.planmytraining.dto.CreateRoutineDto;
import com.planmytraining.dto.ExerciseDto;
import com.planmytraining.dto.MuscleBalanceDto;
import com.planmytraining.dto.MuscleGroupRatingDto;
import com.planmytraining.dto.ProgramDto;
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
class MuscleBalanceApiTest {

    @Autowired
    private TestRestTemplate rest;

    @Test
    void getBalance_returnsRatiosAndVolumes() {
        ProgramDto program = createPushPullProgram();

        ResponseEntity<MuscleBalanceDto> response = rest.getForEntity(
                "/api/programs/" + program.id() + "/balance", MuscleBalanceDto.class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        MuscleBalanceDto balance = response.getBody();
        assertNotNull(balance);
        assertNotNull(balance.volumes());
        assertTrue(balance.pushPullRatio() > 0);
    }

    @Test
    void getBalance_pushHeavyProgram_generatesWarnings() {
        ProgramDto program = createPushOnlyProgram();

        ResponseEntity<MuscleBalanceDto> response = rest.getForEntity(
                "/api/programs/" + program.id() + "/balance", MuscleBalanceDto.class);

        MuscleBalanceDto balance = response.getBody();
        assertNotNull(balance);
        assertNotNull(balance.warnings());
        assertTrue(balance.warnings().stream()
                .anyMatch(w -> "PUSH_PULL".equals(w.muscleGroup())));
    }

    @Test
    void getBalance_programNotFound_returnsError() {
        UUID fakeId = UUID.randomUUID();

        ResponseEntity<String> response = rest.getForEntity(
                "/api/programs/" + fakeId + "/balance", String.class);

        assertTrue(response.getStatusCode().is4xxClientError() || response.getStatusCode().is5xxServerError());
    }

    @Test
    void getBalance_emptyProgram_returnsZeroRatios() {
        ProgramDto program = rest.postForEntity("/api/programs",
                new CreateProgramDto("Empty Balance " + UUID.randomUUID().toString().substring(0, 4), 3),
                ProgramDto.class).getBody();

        ResponseEntity<MuscleBalanceDto> response = rest.getForEntity(
                "/api/programs/" + program.id() + "/balance", MuscleBalanceDto.class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        MuscleBalanceDto balance = response.getBody();
        assertNotNull(balance);
        assertEquals(0.0, balance.pushPullRatio(), 0.001);
    }

    private ProgramDto createPushPullProgram() {
        ExerciseDto bench = createExercise("Balance Bench " + UUID.randomUUID().toString().substring(0, 4), List.of(
                new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL),
                new MuscleGroupRatingDto(MuscleGroup.TRICEPS, Effectiveness.MEDIUM)
        ));
        ExerciseDto row = createExercise("Balance Row " + UUID.randomUUID().toString().substring(0, 4), List.of(
                new MuscleGroupRatingDto(MuscleGroup.BACK, Effectiveness.FULL),
                new MuscleGroupRatingDto(MuscleGroup.BICEPS, Effectiveness.HIGH)
        ));

        RoutineDto routine = createRoutine("Balance Day " + UUID.randomUUID().toString().substring(0, 4));
        addExerciseToRoutine(routine.id(), bench.id(), 4, 8);
        addExerciseToRoutine(routine.id(), row.id(), 4, 8);

        ProgramDto program = rest.postForEntity("/api/programs",
                new CreateProgramDto("Balance Program " + UUID.randomUUID().toString().substring(0, 4), 3),
                ProgramDto.class).getBody();
        rest.postForEntity("/api/programs/" + program.id() + "/routines/" + routine.id(), null, ProgramDto.class);

        return rest.getForEntity("/api/programs/" + program.id(), ProgramDto.class).getBody();
    }

    private ProgramDto createPushOnlyProgram() {
        ExerciseDto bench = createExercise("Push Bench " + UUID.randomUUID().toString().substring(0, 4), List.of(
                new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL),
                new MuscleGroupRatingDto(MuscleGroup.FRONT_DELT, Effectiveness.HIGH),
                new MuscleGroupRatingDto(MuscleGroup.TRICEPS, Effectiveness.MEDIUM)
        ));
        ExerciseDto ohp = createExercise("Push OHP " + UUID.randomUUID().toString().substring(0, 4), List.of(
                new MuscleGroupRatingDto(MuscleGroup.FRONT_DELT, Effectiveness.FULL),
                new MuscleGroupRatingDto(MuscleGroup.SIDE_DELT, Effectiveness.HIGH),
                new MuscleGroupRatingDto(MuscleGroup.TRICEPS, Effectiveness.HIGH)
        ));

        RoutineDto routine = createRoutine("Push Only " + UUID.randomUUID().toString().substring(0, 4));
        addExerciseToRoutine(routine.id(), bench.id(), 4, 8);
        addExerciseToRoutine(routine.id(), ohp.id(), 4, 10);

        ProgramDto program = rest.postForEntity("/api/programs",
                new CreateProgramDto("Push Only Program " + UUID.randomUUID().toString().substring(0, 4), 4),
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
}
