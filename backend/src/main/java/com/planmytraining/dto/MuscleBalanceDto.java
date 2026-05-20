package com.planmytraining.dto;

import java.util.List;

public record MuscleBalanceDto(
        List<MuscleGroupVolumeDto> volumes,
        List<BalanceWarningDto> warnings,
        double pushPullRatio,
        double upperLowerRatio
) {}
