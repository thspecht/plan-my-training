package com.planmytraining.dto;

public record ExerciseExportDto(
        String name,
        String equipment,
        int sets,
        int reps
) {}
