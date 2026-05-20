package com.planmytraining.service;

import com.planmytraining.dto.AddExerciseToRoutineDto;
import com.planmytraining.dto.CreateRoutineDto;
import com.planmytraining.dto.RoutineDto;
import com.planmytraining.dto.RoutineExerciseDto;
import com.planmytraining.model.Exercise;
import com.planmytraining.model.Routine;
import com.planmytraining.repository.ExerciseRepository;
import com.planmytraining.repository.RoutineRepository;
import com.planmytraining.repository.RoutineExerciseRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class RoutineService {

    private final RoutineRepository routineRepository;
    private final ExerciseRepository exerciseRepository;
    private final RoutineExerciseRepository routineExerciseRepository;

    public RoutineService(RoutineRepository routineRepository,
                          ExerciseRepository exerciseRepository,
                          RoutineExerciseRepository routineExerciseRepository) {
        this.routineRepository = routineRepository;
        this.exerciseRepository = exerciseRepository;
        this.routineExerciseRepository = routineExerciseRepository;
    }

    public List<RoutineDto> findAll() {
        return routineRepository.findAll(Sort.by("name").ascending()).stream()
                .map(this::toDto)
                .toList();
    }

    public RoutineDto findById(UUID id) {
        Routine routine = routineRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Routine not found: " + id));
        return toDto(routine);
    }

    @Transactional
    public RoutineDto create(CreateRoutineDto dto) {
        Routine routine = new Routine(dto.name());
        Routine saved = routineRepository.save(routine);
        return toDto(saved);
    }

    @Transactional
    public RoutineDto update(UUID id, CreateRoutineDto dto) {
        Routine routine = routineRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Routine not found: " + id));
        routine.setName(dto.name());
        routineRepository.save(routine);
        return toDto(routine);
    }

    @Transactional
    public RoutineDto addExercise(UUID routineId, AddExerciseToRoutineDto dto) {
        Routine routine = routineRepository.findById(routineId)
                .orElseThrow(() -> new IllegalArgumentException("Routine not found: " + routineId));
        Exercise exercise = exerciseRepository.findById(dto.exerciseId())
                .orElseThrow(() -> new IllegalArgumentException("Exercise not found: " + dto.exerciseId()));

        boolean alreadyExists = routine.getExercises().stream()
                .anyMatch(re -> re.getExercise().getId().equals(dto.exerciseId()));
        if (alreadyExists) {
            throw new DuplicateExerciseException(exercise.getName(), routine.getName());
        }

        routine.addExercise(exercise, dto.sets(), dto.reps());
        routineRepository.save(routine);
        return toDto(routine);
    }

    @Transactional
    public void removeExercise(UUID routineId, UUID routineExerciseId) {
        Routine routine = routineRepository.findById(routineId)
                .orElseThrow(() -> new IllegalArgumentException("Routine not found: " + routineId));
        routine.getExercises().removeIf(re -> re.getId().equals(routineExerciseId));
        routineRepository.save(routine);
    }

    @Transactional
    public void delete(UUID id) {
        routineRepository.deleteById(id);
    }

    private RoutineDto toDto(Routine routine) {
        List<RoutineExerciseDto> exercises = routine.getExercises().stream()
                .sorted(Comparator.comparing(re -> re.getExercise().getName(), String.CASE_INSENSITIVE_ORDER))
                .map(re -> new RoutineExerciseDto(
                        re.getId(),
                        re.getExercise().getId(),
                        re.getExercise().getName(),
                        re.getSets(),
                        re.getReps()))
                .toList();
        return new RoutineDto(routine.getId(), routine.getName(), exercises);
    }
}
