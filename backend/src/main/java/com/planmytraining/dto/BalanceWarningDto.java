package com.planmytraining.dto;

public record BalanceWarningDto(
        String severity,
        String muscleGroup,
        String message
) {}
