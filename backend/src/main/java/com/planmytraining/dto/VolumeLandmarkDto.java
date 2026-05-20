package com.planmytraining.dto;

import com.planmytraining.model.MuscleGroup;

public record VolumeLandmarkDto(MuscleGroup muscleGroup, double mev, double mav, double mrv) {
}
