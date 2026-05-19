package com.planmytraining.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateProgramDto(@NotBlank String name) {
}
