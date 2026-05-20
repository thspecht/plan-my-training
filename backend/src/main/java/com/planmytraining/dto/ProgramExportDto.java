package com.planmytraining.dto;

import java.util.List;

public record ProgramExportDto(
        String programName,
        int trainingDaysPerWeek,
        List<RoutineExportDto> routines
) {}
