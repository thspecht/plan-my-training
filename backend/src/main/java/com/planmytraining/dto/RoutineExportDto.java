package com.planmytraining.dto;

import java.util.List;

public record RoutineExportDto(
        String name,
        List<ExerciseExportDto> exercises,
        List<MuscleGroupVolumeDto> volume
) {}
