package com.planmytraining.dto;

import java.util.UUID;

public record RoutineExerciseDto(UUID id, UUID exerciseId, String exerciseName, int sets, int reps) {
}
