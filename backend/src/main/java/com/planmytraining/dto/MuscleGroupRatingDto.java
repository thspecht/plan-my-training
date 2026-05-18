package com.planmytraining.dto;

import com.planmytraining.model.MuscleGroup;

public record MuscleGroupRatingDto(MuscleGroup muscleGroup, int effectivenessPercent) {
}
