package com.planmytraining.service;

import com.planmytraining.dto.CreateExerciseDto;
import com.planmytraining.dto.ExerciseDto;
import com.planmytraining.dto.MuscleGroupRatingDto;
import com.planmytraining.model.Exercise;
import com.planmytraining.repository.ExerciseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ExerciseService {

    private final ExerciseRepository exerciseRepository;

    public ExerciseService(ExerciseRepository exerciseRepository) {
        this.exerciseRepository = exerciseRepository;
    }

    public List<ExerciseDto> findAll() {
        return exerciseRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }

    public ExerciseDto findById(Long id) {
        Exercise exercise = exerciseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Exercise not found: " + id));
        return toDto(exercise);
    }

    @Transactional
    public ExerciseDto create(CreateExerciseDto dto) {
        Exercise exercise = new Exercise(dto.name());
        for (MuscleGroupRatingDto rating : dto.muscleGroups()) {
            exercise.addMuscleGroup(rating.muscleGroup(), rating.effectivenessPercent());
        }
        Exercise saved = exerciseRepository.save(exercise);
        return toDto(saved);
    }

    @Transactional
    public void delete(Long id) {
        exerciseRepository.deleteById(id);
    }

    private ExerciseDto toDto(Exercise exercise) {
        List<MuscleGroupRatingDto> ratings = exercise.getMuscleGroups().stream()
                .map(emg -> new MuscleGroupRatingDto(emg.getMuscleGroup(), emg.getEffectivenessPercent()))
                .toList();
        return new ExerciseDto(exercise.getId(), exercise.getName(), ratings);
    }
}
