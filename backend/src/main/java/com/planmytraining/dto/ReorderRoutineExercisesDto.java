package com.planmytraining.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.UUID;

public record ReorderRoutineExercisesDto(@NotNull List<UUID> exerciseIds) {
}
