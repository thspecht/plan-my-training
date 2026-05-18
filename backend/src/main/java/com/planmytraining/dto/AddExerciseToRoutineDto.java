package com.planmytraining.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record AddExerciseToRoutineDto(
        @NotNull Long exerciseId,
        @Min(1) int sets,
        @Min(1) int reps) {
}
