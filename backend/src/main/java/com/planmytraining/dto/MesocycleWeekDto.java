package com.planmytraining.dto;

import java.util.List;

public record MesocycleWeekDto(
        int weekNumber,
        double volumeMultiplier,
        boolean isDeload,
        List<MuscleGroupVolumeDto> projectedVolume
) {}
