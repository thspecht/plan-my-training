package com.planmytraining.dto;

import java.util.List;

public record ExerciseDto(Long id, String name, List<MuscleGroupRatingDto> muscleGroups) {
}
