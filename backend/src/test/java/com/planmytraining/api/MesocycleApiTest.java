package com.planmytraining.api;

import com.planmytraining.dto.AddExerciseToRoutineDto;
import com.planmytraining.dto.CreateExerciseDto;
import com.planmytraining.dto.CreateMesocycleDto;
import com.planmytraining.dto.CreateProgramDto;
import com.planmytraining.dto.CreateRoutineDto;
import com.planmytraining.dto.ExerciseDto;
import com.planmytraining.dto.MesocycleDto;
import com.planmytraining.dto.MuscleBalanceDto;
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
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class MesocycleApiTest {

    @Autowired
    private TestRestTemplate rest;

    @Test
    void generateMesocycle_returnsWeekPlan() {
        ProgramDto program = createProgramWithExercise();

        CreateMesocycleDto request = new CreateMesocycleDto(program.id(), 4, 100, 10, false);
        ResponseEntity<MesocycleDto> response = rest.postForEntity("/api/mesocycles/generate", request, MesocycleDto.class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        MesocycleDto mesocycle = response.getBody();
        assertNotNull(mesocycle);
        assertEquals(4, mesocycle.weeks());
        assertEquals(4, mesocycle.weekPlan().size());
        assertFalse(mesocycle.includeDeload());
        assertEquals(program.id(), mesocycle.programId());
    }

    @Test
    void generateMesocycle_withDeload_lastWeekIsDeload() {
        ProgramDto program = createProgramWithExercise();

        CreateMesocycleDto request = new CreateMesocycleDto(program.id(), 4, 100, 10, true);
        ResponseEntity<MesocycleDto> response = rest.postForEntity("/api/mesocycles/generate", request, MesocycleDto.class);

        MesocycleDto mesocycle = response.getBody();
        assertNotNull(mesocycle);
        assertTrue(mesocycle.includeDeload());
        assertTrue(mesocycle.weekPlan().get(3).isDeload());
        assertFalse(mesocycle.weekPlan().get(0).isDeload());
    }

    @Test
    void generateMesocycle_volumeProgressesWeekly() {
        ProgramDto program = createProgramWithExercise();

        CreateMesocycleDto request = new CreateMesocycleDto(program.id(), 3, 100, 10, false);
        ResponseEntity<MesocycleDto> response = rest.postForEntity("/api/mesocycles/generate", request, MesocycleDto.class);

        MesocycleDto mesocycle = response.getBody();
        assertNotNull(mesocycle);
        assertEquals(1.0, mesocycle.weekPlan().get(0).volumeMultiplier(), 0.001);
        assertEquals(1.1, mesocycle.weekPlan().get(1).volumeMultiplier(), 0.001);
        assertEquals(1.2, mesocycle.weekPlan().get(2).volumeMultiplier(), 0.001);
    }

    @Test
    void generateMesocycle_eachWeekHasProjectedVolume() {
        ProgramDto program = createProgramWithExercise();

        CreateMesocycleDto request = new CreateMesocycleDto(program.id(), 2, 100, 10, false);
        ResponseEntity<MesocycleDto> response = rest.postForEntity("/api/mesocycles/generate", request, MesocycleDto.class);

        MesocycleDto mesocycle = response.getBody();
        assertNotNull(mesocycle);
        assertNotNull(mesocycle.weekPlan().get(0).projectedVolume());
        assertFalse(mesocycle.weekPlan().get(0).projectedVolume().isEmpty());
    }

    @Test
    void generateMesocycle_programNotFound_returnsError() {
        CreateMesocycleDto request = new CreateMesocycleDto(UUID.randomUUID(), 4, 100, 10, false);
        ResponseEntity<String> response = rest.postForEntity("/api/mesocycles/generate", request, String.class);

        assertTrue(response.getStatusCode().is4xxClientError() || response.getStatusCode().is5xxServerError());
    }

    private ProgramDto createProgramWithExercise() {
        ExerciseDto exercise = createExercise("Meso Bench " + UUID.randomUUID().toString().substring(0, 4), List.of(
                new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL),
                new MuscleGroupRatingDto(MuscleGroup.TRICEPS, Effectiveness.MEDIUM)
        ));
        RoutineDto routine = createRoutine("Meso Push " + UUID.randomUUID().toString().substring(0, 4));
        addExerciseToRoutine(routine.id(), exercise.id(), 4, 8);

        ProgramDto program = rest.postForEntity("/api/programs",
                new CreateProgramDto("Meso Program " + UUID.randomUUID().toString().substring(0, 4), 4),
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
