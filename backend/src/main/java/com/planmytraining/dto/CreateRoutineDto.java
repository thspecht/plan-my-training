package com.planmytraining.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateRoutineDto(@NotBlank String name) {
}
