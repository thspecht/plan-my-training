package com.planmytraining.dto;

import com.planmytraining.model.Equipment;

import java.util.List;
import java.util.UUID;

public record ExerciseDto(UUID id, String name, Equipment equipment, List<MuscleGroupRatingDto> muscleGroups) {
}
