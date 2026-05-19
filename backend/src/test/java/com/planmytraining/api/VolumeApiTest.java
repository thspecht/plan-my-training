package com.planmytraining.api;

import com.planmytraining.dto.AddExerciseToRoutineDto;
import com.planmytraining.dto.CreateExerciseDto;
import com.planmytraining.dto.CreateRoutineDto;
import com.planmytraining.dto.ExerciseDto;
import com.planmytraining.dto.MuscleGroupRatingDto;
import com.planmytraining.dto.MuscleGroupVolumeDto;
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
class VolumeApiTest {

    @Autowired
    private TestRestTemplate rest;

    @Test
    void calculateForRoutine_returnsVolumePerMuscleGroup() {
        ExerciseDto exercise = createExercise("Volume Bench", List.of(
                new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL),
                new MuscleGroupRatingDto(MuscleGroup.TRICEPS, Effectiveness.MEDIUM)
        ));
        RoutineDto routine = createRoutine("Volume Push");
        addExerciseToRoutine(routine.id(), exercise.id(), 4, 8);

        ResponseEntity<MuscleGroupVolumeDto[]> response = rest.getForEntity(
                "/api/volume/routine/" + routine.id(), MuscleGroupVolumeDto[].class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        MuscleGroupVolumeDto[] volumes = response.getBody();
        assertNotNull(volumes);
        assertEquals(2, volumes.length);
        assertEquals(4.0, findVolume(volumes, MuscleGroup.CHEST), 0.001);
        assertEquals(2.0, findVolume(volumes, MuscleGroup.TRICEPS), 0.001);
    }

    @Test
    void calculateForRoutine_multipleExercises_accumulatesVolume() {
        ExerciseDto bench = createExercise("Vol Bench 2", List.of(
                new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL),
                new MuscleGroupRatingDto(MuscleGroup.TRICEPS, Effectiveness.MEDIUM)
        ));
        ExerciseDto ohp = createExercise("Vol OHP", List.of(
                new MuscleGroupRatingDto(MuscleGroup.FRONT_DELT, Effectiveness.FULL),
                new MuscleGroupRatingDto(MuscleGroup.TRICEPS, Effectiveness.HIGH)
        ));
        RoutineDto routine = createRoutine("Volume Push 2");
        addExerciseToRoutine(routine.id(), bench.id(), 4, 8);
        addExerciseToRoutine(routine.id(), ohp.id(), 3, 10);

        ResponseEntity<MuscleGroupVolumeDto[]> response = rest.getForEntity(
                "/api/volume/routine/" + routine.id(), MuscleGroupVolumeDto[].class);

        MuscleGroupVolumeDto[] volumes = response.getBody();
        assertEquals(4.0, findVolume(volumes, MuscleGroup.CHEST), 0.001);
        assertEquals(3.0, findVolume(volumes, MuscleGroup.FRONT_DELT), 0.001);
        // Triceps: (4 * 50%) + (3 * 75%) = 2.0 + 2.25 = 4.25
        assertEquals(4.25, findVolume(volumes, MuscleGroup.TRICEPS), 0.001);
    }

    @Test
    void calculateForRoutine_emptyRoutine_returnsEmptyList() {
        RoutineDto routine = createRoutine("Empty Routine");

        ResponseEntity<MuscleGroupVolumeDto[]> response = rest.getForEntity(
                "/api/volume/routine/" + routine.id(), MuscleGroupVolumeDto[].class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(0, response.getBody().length);
    }

    @Test
    void calculateForRoutine_resultsSortedByVolumeDescending() {
        ExerciseDto exercise = createExercise("Sort Test Exercise", List.of(
                new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL),
                new MuscleGroupRatingDto(MuscleGroup.TRICEPS, Effectiveness.LOW),
                new MuscleGroupRatingDto(MuscleGroup.FRONT_DELT, Effectiveness.HIGH)
        ));
        RoutineDto routine = createRoutine("Sort Routine");
        addExerciseToRoutine(routine.id(), exercise.id(), 4, 10);

        ResponseEntity<MuscleGroupVolumeDto[]> response = rest.getForEntity(
                "/api/volume/routine/" + routine.id(), MuscleGroupVolumeDto[].class);

        MuscleGroupVolumeDto[] volumes = response.getBody();
        assertEquals(3, volumes.length);
        assertTrue(volumes[0].volume() >= volumes[1].volume());
        assertTrue(volumes[1].volume() >= volumes[2].volume());
    }

    @Test
    void calculateForWeek_combinesMultipleRoutines() {
        ExerciseDto bench = createExercise("Week Bench", List.of(
                new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL)
        ));
        ExerciseDto squat = createExercise("Week Squat", List.of(
                new MuscleGroupRatingDto(MuscleGroup.QUADS, Effectiveness.FULL)
        ));

        RoutineDto pushDay = createRoutine("Week Push");
        addExerciseToRoutine(pushDay.id(), bench.id(), 4, 8);

        RoutineDto legDay = createRoutine("Week Legs");
        addExerciseToRoutine(legDay.id(), squat.id(), 5, 5);

        ResponseEntity<MuscleGroupVolumeDto[]> response = rest.getForEntity(
                "/api/volume/week?routineIds=" + pushDay.id() + "&routineIds=" + legDay.id(),
                MuscleGroupVolumeDto[].class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        MuscleGroupVolumeDto[] volumes = response.getBody();
        assertEquals(5.0, findVolume(volumes, MuscleGroup.QUADS), 0.001);
        assertEquals(4.0, findVolume(volumes, MuscleGroup.CHEST), 0.001);
    }

    @Test
    void calculateForRoutine_nonExistentRoutine_returnsError() {
        UUID fakeId = UUID.randomUUID();

        ResponseEntity<String> response = rest.getForEntity("/api/volume/routine/" + fakeId, String.class);

        assertTrue(response.getStatusCode().is4xxClientError() || response.getStatusCode().is5xxServerError());
    }

    private ExerciseDto createExercise(String name, List<MuscleGroupRatingDto> muscleGroups) {
        CreateExerciseDto dto = new CreateExerciseDto(name, Equipment.BARBELL, muscleGroups);
        return rest.postForEntity("/api/exercises", dto, ExerciseDto.class).getBody();
    }

    private RoutineDto createRoutine(String name) {
        return rest.postForEntity("/api/routines", new CreateRoutineDto(name), RoutineDto.class).getBody();
    }

    private void addExerciseToRoutine(UUID routineId, UUID exerciseId, int sets, int reps) {
        AddExerciseToRoutineDto dto = new AddExerciseToRoutineDto(exerciseId, sets, reps);
        rest.postForEntity("/api/routines/" + routineId + "/exercises", dto, RoutineDto.class);
    }

    private double findVolume(MuscleGroupVolumeDto[] volumes, MuscleGroup group) {
        for (MuscleGroupVolumeDto v : volumes) {
            if (v.muscleGroup() == group) {
                return v.volume();
            }
        }
        return 0.0;
    }
}
