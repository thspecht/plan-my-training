package com.planmytraining.service;

import com.planmytraining.dto.VolumeLandmarkDto;
import com.planmytraining.model.MuscleGroup;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumMap;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class VolumeLandmarkService {

    private static final EnumMap<MuscleGroup, VolumeLandmarkDto> LANDMARKS = createLandmarks();

    public List<VolumeLandmarkDto> getAllLandmarks() {
        return List.copyOf(LANDMARKS.values());
    }

    private static EnumMap<MuscleGroup, VolumeLandmarkDto> createLandmarks() {
        EnumMap<MuscleGroup, VolumeLandmarkDto> landmarks = new EnumMap<>(MuscleGroup.class);
        landmarks.put(MuscleGroup.CHEST, new VolumeLandmarkDto(MuscleGroup.CHEST, 8, 14, 20));
        landmarks.put(MuscleGroup.BACK, new VolumeLandmarkDto(MuscleGroup.BACK, 8, 14, 20));
        landmarks.put(MuscleGroup.LATS, new VolumeLandmarkDto(MuscleGroup.LATS, 8, 14, 20));
        landmarks.put(MuscleGroup.QUADS, new VolumeLandmarkDto(MuscleGroup.QUADS, 6, 12, 18));
        landmarks.put(MuscleGroup.HAMSTRINGS, new VolumeLandmarkDto(MuscleGroup.HAMSTRINGS, 4, 10, 16));
        landmarks.put(MuscleGroup.GLUTES, new VolumeLandmarkDto(MuscleGroup.GLUTES, 4, 10, 16));
        landmarks.put(MuscleGroup.CALVES, new VolumeLandmarkDto(MuscleGroup.CALVES, 6, 10, 16));
        landmarks.put(MuscleGroup.FRONT_DELT, new VolumeLandmarkDto(MuscleGroup.FRONT_DELT, 4, 10, 16));
        landmarks.put(MuscleGroup.SIDE_DELT, new VolumeLandmarkDto(MuscleGroup.SIDE_DELT, 6, 14, 22));
        landmarks.put(MuscleGroup.REAR_DELT, new VolumeLandmarkDto(MuscleGroup.REAR_DELT, 6, 12, 18));
        landmarks.put(MuscleGroup.BICEPS, new VolumeLandmarkDto(MuscleGroup.BICEPS, 4, 10, 16));
        landmarks.put(MuscleGroup.TRICEPS, new VolumeLandmarkDto(MuscleGroup.TRICEPS, 4, 10, 14));
        landmarks.put(MuscleGroup.FOREARMS, new VolumeLandmarkDto(MuscleGroup.FOREARMS, 2, 8, 14));
        landmarks.put(MuscleGroup.TRAPS, new VolumeLandmarkDto(MuscleGroup.TRAPS, 4, 10, 16));
        landmarks.put(MuscleGroup.ABS, new VolumeLandmarkDto(MuscleGroup.ABS, 4, 10, 16));
        landmarks.put(MuscleGroup.SHOULDERS, new VolumeLandmarkDto(MuscleGroup.SHOULDERS, 6, 12, 18));
        return landmarks;
    }
}
