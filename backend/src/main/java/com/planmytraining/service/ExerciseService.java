package com.planmytraining.service;

import com.planmytraining.dto.CreateExerciseDto;
import com.planmytraining.dto.ExerciseAlternativeDto;
import com.planmytraining.dto.ExerciseDto;
import com.planmytraining.dto.MuscleGroupRatingDto;
import com.planmytraining.model.Exercise;
import com.planmytraining.model.ExerciseMuscleGroup;
import com.planmytraining.model.MuscleGroup;
import com.planmytraining.repository.ExerciseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Sort;

import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ExerciseService {

    private final ExerciseRepository exerciseRepository;

    public ExerciseService(ExerciseRepository exerciseRepository) {
        this.exerciseRepository = exerciseRepository;
    }

    public List<ExerciseDto> findAll() {
        return exerciseRepository.findAll(Sort.by("name").ascending()).stream()
                .map(this::toDto)
                .toList();
    }

    public ExerciseDto findById(UUID id) {
        Exercise exercise = exerciseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Exercise not found: " + id));
        return toDto(exercise);
    }

    @Transactional
    public ExerciseDto create(CreateExerciseDto dto) {
        Exercise exercise = new Exercise(dto.name(), dto.equipment());
        for (MuscleGroupRatingDto rating : dto.muscleGroups()) {
            exercise.addMuscleGroup(rating.muscleGroup(), rating.effectiveness());
        }
        Exercise saved = exerciseRepository.save(exercise);
        return toDto(saved);
    }

    @Transactional
    public ExerciseDto update(UUID id, CreateExerciseDto dto) {
        Exercise exercise = exerciseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Exercise not found: " + id));
        exercise.setName(dto.name());
        exercise.setEquipment(dto.equipment());
        exercise.getMuscleGroups().clear();
        for (MuscleGroupRatingDto rating : dto.muscleGroups()) {
            exercise.addMuscleGroup(rating.muscleGroup(), rating.effectiveness());
        }
        Exercise saved = exerciseRepository.save(exercise);
        return toDto(saved);
    }

    public List<ExerciseAlternativeDto> findAlternatives(UUID id) {
        Exercise source = exerciseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Exercise not found: " + id));

        Map<MuscleGroup, Integer> sourceProfile = buildMuscleProfile(source);

        return exerciseRepository.findAll().stream()
                .filter(candidate -> !candidate.getId().equals(id))
                .map(candidate -> {
                    double score = calculateSimilarity(sourceProfile, candidate, source);
                    return new ExerciseAlternativeDto(toDto(candidate), score);
                })
                .filter(alt -> alt.similarityScore() > 0)
                .sorted(Comparator.comparingDouble(ExerciseAlternativeDto::similarityScore).reversed())
                .limit(5)
                .toList();
    }

    @Transactional
    public void delete(UUID id) {
        exerciseRepository.deleteById(id);
    }

    double calculateSimilarity(Map<MuscleGroup, Integer> sourceProfile, Exercise candidate, Exercise source) {
        Map<MuscleGroup, Integer> candidateProfile = buildMuscleProfile(candidate);

        double dotProduct = 0;
        double sourceMagnitude = 0;
        double candidateMagnitude = 0;

        for (MuscleGroup mg : MuscleGroup.values()) {
            int s = sourceProfile.getOrDefault(mg, 0);
            int c = candidateProfile.getOrDefault(mg, 0);
            dotProduct += (double) s * c;
            sourceMagnitude += (double) s * s;
            candidateMagnitude += (double) c * c;
        }

        if (sourceMagnitude == 0 || candidateMagnitude == 0) {
            return 0;
        }

        double cosineSimilarity = dotProduct / (Math.sqrt(sourceMagnitude) * Math.sqrt(candidateMagnitude));

        double equipmentBonus = (source.getEquipment() == candidate.getEquipment()) ? 0.05 : 0;

        return Math.min(1.0, cosineSimilarity + equipmentBonus);
    }

    Map<MuscleGroup, Integer> buildMuscleProfile(Exercise exercise) {
        Map<MuscleGroup, Integer> profile = new EnumMap<>(MuscleGroup.class);
        for (ExerciseMuscleGroup emg : exercise.getMuscleGroups()) {
            profile.put(emg.getMuscleGroup(), emg.getEffectiveness().getPercent());
        }
        return profile;
    }

    private ExerciseDto toDto(Exercise exercise) {
        List<MuscleGroupRatingDto> ratings = exercise.getMuscleGroups().stream()
                .map(emg -> new MuscleGroupRatingDto(emg.getMuscleGroup(), emg.getEffectiveness()))
                .toList();
        return new ExerciseDto(exercise.getId(), exercise.getName(), exercise.getEquipment(), ratings);
    }
}
