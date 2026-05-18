package com.planmytraining.dto;

import java.util.List;
import java.util.UUID;

public record RoutineDto(UUID id, String name, List<RoutineExerciseDto> exercises) {
}
