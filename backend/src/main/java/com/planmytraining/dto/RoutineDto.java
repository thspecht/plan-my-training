package com.planmytraining.dto;

import java.util.List;

public record RoutineDto(Long id, String name, List<RoutineExerciseDto> exercises) {
}
