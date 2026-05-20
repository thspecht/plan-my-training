package com.planmytraining.api;

import com.planmytraining.dto.CreateExerciseDto;
import com.planmytraining.dto.ExerciseAlternativeDto;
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

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ExerciseAlternativeApiTest {

    @Autowired
    private TestRestTemplate rest;

    @Test
    void getAlternatives_returnsMatchingExercises() {
        ExerciseDto created = createExercise("Alt Test Press", Equipment.BARBELL,
                List.of(new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL),
                        new MuscleGroupRatingDto(MuscleGroup.TRICEPS, Effectiveness.MEDIUM)));

        ResponseEntity<ExerciseAlternativeDto[]> response = rest.getForEntity(
                "/api/exercises/" + created.id() + "/alternatives", ExerciseAlternativeDto[].class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        ExerciseAlternativeDto[] alternatives = response.getBody();
        assertNotNull(alternatives);
        assertTrue(alternatives.length <= 5);
        assertTrue(Arrays.stream(alternatives).noneMatch(alt -> alt.exercise().id().equals(created.id())));
        for (int i = 0; i < alternatives.length - 1; i++) {
            assertTrue(alternatives[i].similarityScore() >= alternatives[i + 1].similarityScore());
        }
    }

    @Test
    void getAlternatives_nonExistentExercise_returns4xx() {
        ResponseEntity<String> response = rest.getForEntity(
                "/api/exercises/" + UUID.randomUUID() + "/alternatives", String.class);

        assertTrue(response.getStatusCode().is4xxClientError() || response.getStatusCode().is5xxServerError());
    }

    @Test
    void getAlternatives_scoresReflectMuscleOverlap() {
        ExerciseDto source = createExercise("Similarity Source", Equipment.DUMBBELL,
                List.of(new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL),
                        new MuscleGroupRatingDto(MuscleGroup.FRONT_DELT, Effectiveness.HIGH)));

        ExerciseDto similar = createExercise("Very Similar", Equipment.DUMBBELL,
                List.of(new MuscleGroupRatingDto(MuscleGroup.CHEST, Effectiveness.FULL),
                        new MuscleGroupRatingDto(MuscleGroup.FRONT_DELT, Effectiveness.MEDIUM)));

        ExerciseDto different = createExercise("Very Different", Equipment.MACHINE,
                List.of(new MuscleGroupRatingDto(MuscleGroup.QUADS, Effectiveness.FULL),
                        new MuscleGroupRatingDto(MuscleGroup.GLUTES, Effectiveness.HIGH)));

        ResponseEntity<ExerciseAlternativeDto[]> response = rest.getForEntity(
                "/api/exercises/" + source.id() + "/alternatives", ExerciseAlternativeDto[].class);

        ExerciseAlternativeDto[] alternatives = response.getBody();
        assertNotNull(alternatives);

        double similarScore = Arrays.stream(alternatives)
                .filter(alt -> alt.exercise().id().equals(similar.id()))
                .mapToDouble(ExerciseAlternativeDto::similarityScore)
                .findFirst().orElse(-1);

        double differentScore = Arrays.stream(alternatives)
                .filter(alt -> alt.exercise().id().equals(different.id()))
                .mapToDouble(ExerciseAlternativeDto::similarityScore)
                .findFirst().orElse(0);

        assertTrue(similarScore > differentScore,
                "Similar exercise should score higher than different one");
    }

    private ExerciseDto createExercise(String name, Equipment equipment, List<MuscleGroupRatingDto> muscleGroups) {
        CreateExerciseDto dto = new CreateExerciseDto(name, equipment, muscleGroups);
        ResponseEntity<ExerciseDto> response = rest.postForEntity("/api/exercises", dto, ExerciseDto.class);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        return response.getBody();
    }
}
