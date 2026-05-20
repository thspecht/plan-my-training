package com.planmytraining.dto;

import java.util.List;

public record ProgramTemplateDto(
        String id,
        String name,
        String description,
        int trainingDaysPerWeek,
        List<RoutineTemplateDto> routines
) {
    public record RoutineTemplateDto(String name, List<ExerciseTemplateDto> exercises) {
    }

    public record ExerciseTemplateDto(String exerciseName, int sets, int reps) {
    }
}
