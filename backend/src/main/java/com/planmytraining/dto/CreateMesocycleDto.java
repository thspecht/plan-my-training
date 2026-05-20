package com.planmytraining.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateMesocycleDto(
        @NotNull UUID programId,
        @Min(2) @Max(12) int weeks,
        @Min(50) @Max(150) int startingMultiplierPercent,
        @Min(0) @Max(50) int weeklyIncrementPercent,
        boolean includeDeload
) {}
