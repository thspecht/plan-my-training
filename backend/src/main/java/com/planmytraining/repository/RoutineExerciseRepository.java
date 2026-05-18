package com.planmytraining.repository;

import com.planmytraining.model.RoutineExercise;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface RoutineExerciseRepository extends JpaRepository<RoutineExercise, UUID> {
}
