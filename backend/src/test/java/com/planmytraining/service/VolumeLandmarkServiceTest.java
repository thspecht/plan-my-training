package com.planmytraining.service;

import com.planmytraining.dto.VolumeLandmarkDto;
import com.planmytraining.model.MuscleGroup;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class VolumeLandmarkServiceTest {

    private final VolumeLandmarkService volumeLandmarkService = new VolumeLandmarkService();

    @Test
    void getAllLandmarks_returnsAllMuscleGroups() {
        List<VolumeLandmarkDto> result = volumeLandmarkService.getAllLandmarks();

        Set<MuscleGroup> muscleGroups = result.stream()
                .map(VolumeLandmarkDto::muscleGroup)
                .collect(Collectors.toSet());

        assertEquals(MuscleGroup.values().length, result.size());
        assertEquals(Arrays.stream(MuscleGroup.values()).collect(Collectors.toSet()), muscleGroups);
    }

    @Test
    void getAllLandmarks_returnsIncreasingLandmarks() {
        List<VolumeLandmarkDto> result = volumeLandmarkService.getAllLandmarks();

        assertTrue(result.stream().allMatch(landmark -> landmark.mev() < landmark.mav()
                && landmark.mav() < landmark.mrv()));
    }

    @Test
    void getAllLandmarks_returnsExpectedResearchDefaults() {
        List<VolumeLandmarkDto> result = volumeLandmarkService.getAllLandmarks();

        assertLandmark(result, MuscleGroup.CHEST, 8, 14, 20);
        assertLandmark(result, MuscleGroup.SIDE_DELT, 6, 14, 22);
        assertLandmark(result, MuscleGroup.FOREARMS, 2, 8, 14);
    }

    private void assertLandmark(List<VolumeLandmarkDto> landmarks, MuscleGroup muscleGroup, double mev, double mav, double mrv) {
        VolumeLandmarkDto landmark = landmarks.stream()
                .filter(entry -> entry.muscleGroup() == muscleGroup)
                .findFirst()
                .orElseThrow();

        assertEquals(mev, landmark.mev(), 0.001);
        assertEquals(mav, landmark.mav(), 0.001);
        assertEquals(mrv, landmark.mrv(), 0.001);
    }
}
