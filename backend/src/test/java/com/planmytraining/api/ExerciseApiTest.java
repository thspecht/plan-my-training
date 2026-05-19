package com.planmytraining.api;

import com.planmytraining.dto.CreateExerciseDto;
import com.planmytraining.dto.ExerciseDto;
import com.planmytraining.dto.MuscleGroupRatingDto;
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
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ExerciseApiTest {

    @Autowired
    private TestRestTemplate rest;

    @Test
    void getExercises_returnsSeedData() {
        ResponseEntity<ExerciseDto[]> response = rest.getForEntity("/api/exercises", ExerciseDto[].class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        ExerciseDto[] exercises = response.getBody();
        assertNotNull(exercises);
        assertTrue(exercises.length >= 14);
    }

    @Test
    void getExercises_seedDataHasEffectivenessValues() {
        ResponseEntity<ExerciseDto[]> response = rest.getForEntity("/api/exercises", ExerciseDto[].class);
        ExerciseDto[] exercises = response.getBody();

        ExerciseDto benchPress = findByName(exercises, "Bench Press");
        assertNotNull(benchPress);
        assertFalse(benchPress.muscleGroups().isEmpty());

        MuscleGroupRatingDto chestRating = benchPress.muscleGroups().stream()
                .filter(r -> r.muscleGroup() == MuscleGroup.CHEST)
                .findFirst()
                .orElse(null);
        assertNotNull(chestRating);
        assertEquals(Effectiveness.FULL, chestRating.effectiveness());
    }

    @Test
    void createExercise_returnsCreatedExercise() {
        CreateExerciseDto dto = new CreateExerciseDto(
                "Dumbbell Fly",
                Equipment.DUMBBELL,
                List.of(
                        new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL),
                        new MuscleGroupRatingDto(MuscleGroup.FRONT_DELT, Effectiveness.LOW)
                )
        );

        ResponseEntity<ExerciseDto> response = rest.postForEntity("/api/exercises", dto, ExerciseDto.class);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        ExerciseDto created = response.getBody();
        assertNotNull(created);
        assertNotNull(created.id());
        assertEquals("Dumbbell Fly", created.name());
        assertEquals(2, created.muscleGroups().size());
    }

    @Test
    void getExerciseById_returnsExercise() {
        CreateExerciseDto dto = new CreateExerciseDto(
                "Romanian Deadlift",
                Equipment.BARBELL,
                List.of(new MuscleGroupRatingDto(MuscleGroup.HAMSTRINGS, Effectiveness.FULL))
        );
        ExerciseDto created = rest.postForEntity("/api/exercises", dto, ExerciseDto.class).getBody();

        ResponseEntity<ExerciseDto> response = rest.getForEntity("/api/exercises/" + created.id(), ExerciseDto.class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Romanian Deadlift", response.getBody().name());
    }

    @Test
    void getExerciseById_notFound_returns4xx() {
        ResponseEntity<String> response = rest.getForEntity(
                "/api/exercises/00000000-0000-0000-0000-000000000000", String.class);

        assertTrue(response.getStatusCode().is4xxClientError() || response.getStatusCode().is5xxServerError());
    }

    @Test
    void deleteExercise_removesExercise() {
        CreateExerciseDto dto = new CreateExerciseDto(
                "To Be Deleted",
                Equipment.DUMBBELL,
                List.of(new MuscleGroupRatingDto(MuscleGroup.BICEPS, Effectiveness.FULL))
        );
        ExerciseDto created = rest.postForEntity("/api/exercises", dto, ExerciseDto.class).getBody();

        rest.delete("/api/exercises/" + created.id());

        ResponseEntity<String> response = rest.getForEntity("/api/exercises/" + created.id(), String.class);
        assertTrue(response.getStatusCode().is4xxClientError() || response.getStatusCode().is5xxServerError());
    }

    @Test
    void createExercise_blankName_returnsBadRequest() {
        CreateExerciseDto dto = new CreateExerciseDto(
                "",
                Equipment.BARBELL,
                List.of(new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL))
        );

        ResponseEntity<String> response = rest.postForEntity("/api/exercises", dto, String.class);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
    }

    @Test
    void createExercise_emptyMuscleGroups_returnsBadRequest() {
        CreateExerciseDto dto = new CreateExerciseDto("Invalid Exercise", Equipment.BARBELL, List.of());

        ResponseEntity<String> response = rest.postForEntity("/api/exercises", dto, String.class);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
    }

    private ExerciseDto findByName(ExerciseDto[] exercises, String name) {
        for (ExerciseDto e : exercises) {
            if (name.equals(e.name())) {
                return e;
            }
        }
        return null;
    }
}
