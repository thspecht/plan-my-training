package com.planmytraining.dto;

import java.util.List;
import java.util.UUID;

public record ExerciseDto(UUID id, String name, List<MuscleGroupRatingDto> muscleGroups) {
}
