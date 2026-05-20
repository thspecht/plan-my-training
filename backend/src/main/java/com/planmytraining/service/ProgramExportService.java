package com.planmytraining.service;

import com.planmytraining.dto.ExerciseExportDto;
import com.planmytraining.dto.MuscleGroupVolumeDto;
import com.planmytraining.dto.ProgramExportDto;
import com.planmytraining.dto.RoutineExportDto;
import com.planmytraining.model.Program;
import com.planmytraining.model.Routine;
import com.planmytraining.model.RoutineExercise;
import com.planmytraining.repository.ProgramRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ProgramExportService {

    private final ProgramRepository programRepository;
    private final VolumeService volumeService;

    public ProgramExportService(ProgramRepository programRepository, VolumeService volumeService) {
        this.programRepository = programRepository;
        this.volumeService = volumeService;
    }

    public ProgramExportDto export(UUID programId) {
        Program program = programRepository.findById(programId)
                .orElseThrow(() -> new IllegalArgumentException("Program not found: " + programId));

        List<RoutineExportDto> routines = program.getRoutines().stream()
                .map(this::toRoutineExport)
                .toList();

        return new ProgramExportDto(program.getName(), program.getTrainingDaysPerWeek(), routines);
    }

    private RoutineExportDto toRoutineExport(Routine routine) {
        List<ExerciseExportDto> exercises = routine.getExercises().stream()
                .sorted(Comparator.comparingInt(RoutineExercise::getSortOrder))
                .map(re -> new ExerciseExportDto(
                        re.getExercise().getName(),
                        re.getExercise().getEquipment() != null ? re.getExercise().getEquipment().name() : null,
                        re.getSets(),
                        re.getReps()
                ))
                .toList();

        List<MuscleGroupVolumeDto> volume = volumeService.calculateForRoutine(routine.getId());

        return new RoutineExportDto(routine.getName(), exercises, volume);
    }
}
