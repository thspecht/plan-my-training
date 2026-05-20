package com.planmytraining.dto;

import java.util.List;
import java.util.UUID;

public record MesocycleDto(
        UUID id,
        UUID programId,
        String programName,
        int weeks,
        double startingMultiplier,
        double weeklyIncrement,
        boolean includeDeload,
        List<MesocycleWeekDto> weekPlan
) {}
