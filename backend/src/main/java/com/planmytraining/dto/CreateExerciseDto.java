package com.planmytraining.dto;

import com.planmytraining.model.Equipment;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record CreateExerciseDto(
        @NotBlank String name,
        @NotNull Equipment equipment,
        @NotEmpty List<MuscleGroupRatingDto> muscleGroups) {
}
