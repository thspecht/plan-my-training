package com.planmytraining.service;

import com.planmytraining.dto.CreateProgramDto;
import com.planmytraining.dto.ProgramDto;
import com.planmytraining.dto.RoutineDto;
import com.planmytraining.dto.RoutineExerciseDto;
import com.planmytraining.model.Program;
import com.planmytraining.model.Routine;
import com.planmytraining.repository.ProgramRepository;
import com.planmytraining.repository.RoutineRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ProgramService {

    private final ProgramRepository programRepository;
    private final RoutineRepository routineRepository;

    public ProgramService(ProgramRepository programRepository, RoutineRepository routineRepository) {
        this.programRepository = programRepository;
        this.routineRepository = routineRepository;
    }

    public List<ProgramDto> findAll() {
        return programRepository.findAll(Sort.by("name").ascending()).stream()
                .map(this::toDto)
                .toList();
    }

    public ProgramDto findById(UUID id) {
        Program program = programRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Program not found: " + id));
        return toDto(program);
    }

    @Transactional
    public ProgramDto create(CreateProgramDto dto) {
        Program program = new Program(dto.name(), dto.trainingDaysPerWeek());
        Program saved = programRepository.save(program);
        return toDto(saved);
    }

    @Transactional
    public ProgramDto update(UUID id, CreateProgramDto dto) {
        Program program = programRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Program not found: " + id));
        program.setName(dto.name());
        program.setTrainingDaysPerWeek(dto.trainingDaysPerWeek());
        programRepository.save(program);
        return toDto(program);
    }

    @Transactional
    public ProgramDto addRoutine(UUID programId, UUID routineId) {
        Program program = programRepository.findById(programId)
                .orElseThrow(() -> new IllegalArgumentException("Program not found: " + programId));
        Routine routine = routineRepository.findById(routineId)
                .orElseThrow(() -> new IllegalArgumentException("Routine not found: " + routineId));

        boolean alreadyAdded = program.getRoutines().stream()
                .anyMatch(r -> r.getId().equals(routineId));
        if (alreadyAdded) {
            throw new DuplicateRoutineException(routine.getName(), program.getName());
        }

        program.addRoutine(routine);
        programRepository.save(program);
        return toDto(program);
    }

    @Transactional
    public void removeRoutine(UUID programId, UUID routineId) {
        Program program = programRepository.findById(programId)
                .orElseThrow(() -> new IllegalArgumentException("Program not found: " + programId));
        Routine routine = routineRepository.findById(routineId)
                .orElseThrow(() -> new IllegalArgumentException("Routine not found: " + routineId));
        program.removeRoutine(routine);
        programRepository.save(program);
    }

    @Transactional
    public void delete(UUID id) {
        programRepository.deleteById(id);
    }

    private ProgramDto toDto(Program program) {
        List<RoutineDto> routines = program.getRoutines().stream()
                .map(this::routineToDto)
                .toList();
        return new ProgramDto(program.getId(), program.getName(), program.getTrainingDaysPerWeek(), routines);
    }

    private RoutineDto routineToDto(Routine routine) {
        var exercises = routine.getExercises().stream()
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
