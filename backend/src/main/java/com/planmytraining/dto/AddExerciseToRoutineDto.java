package com.planmytraining.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record AddExerciseToRoutineDto(
        @NotNull UUID exerciseId,
        @Min(1) int sets,
        @Min(1) int reps) {
}
