package com.planmytraining.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record CreateProgramDto(@NotBlank String name, @Min(1) int trainingDaysPerWeek) {
}
