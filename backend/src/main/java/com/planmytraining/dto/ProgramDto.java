package com.planmytraining.dto;

import java.util.List;
import java.util.UUID;

public record ProgramDto(UUID id, String name, int trainingDaysPerWeek, List<RoutineDto> routines) {
}
