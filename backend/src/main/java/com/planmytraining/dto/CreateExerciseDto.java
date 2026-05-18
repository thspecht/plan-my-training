package com.planmytraining.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record CreateExerciseDto(
        @NotBlank String name,
        @NotEmpty List<MuscleGroupRatingDto> muscleGroups) {
}
