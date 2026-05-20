package com.planmytraining.api;

import com.planmytraining.dto.VolumeLandmarkDto;
import com.planmytraining.model.MuscleGroup;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class VolumeLandmarkApiTest {

    @Autowired
    private TestRestTemplate rest;

    @Test
    void getLandmarks_returnsAllMuscleGroupLandmarks() {
        ResponseEntity<VolumeLandmarkDto[]> response = rest.getForEntity(
                "/api/volume/landmarks", VolumeLandmarkDto[].class);

        assertEquals(HttpStatus.OK, response.getStatusCode());

        VolumeLandmarkDto[] landmarks = response.getBody();
        assertNotNull(landmarks);
        assertEquals(MuscleGroup.values().length, landmarks.length);

        Set<MuscleGroup> muscleGroups = Arrays.stream(landmarks)
                .map(VolumeLandmarkDto::muscleGroup)
                .collect(Collectors.toSet());

        assertEquals(Arrays.stream(MuscleGroup.values()).collect(Collectors.toSet()), muscleGroups);
        assertTrue(Arrays.stream(landmarks).allMatch(landmark -> landmark.muscleGroup() != null));
        assertTrue(Arrays.stream(landmarks).allMatch(landmark -> landmark.mev() < landmark.mav()
                && landmark.mav() < landmark.mrv()));
    }
}
