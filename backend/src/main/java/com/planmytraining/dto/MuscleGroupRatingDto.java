package com.planmytraining.dto;

import com.planmytraining.model.Effectiveness;
import com.planmytraining.model.MuscleGroup;

public record MuscleGroupRatingDto(MuscleGroup muscleGroup, Effectiveness effectiveness) {
}
