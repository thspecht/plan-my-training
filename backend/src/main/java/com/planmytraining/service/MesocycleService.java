package com.planmytraining.service;

import com.planmytraining.dto.CreateMesocycleDto;
import com.planmytraining.dto.MesocycleDto;
import com.planmytraining.dto.MesocycleWeekDto;
import com.planmytraining.dto.MuscleGroupVolumeDto;
import com.planmytraining.model.Program;
import com.planmytraining.repository.ProgramRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class MesocycleService {

    private final ProgramRepository programRepository;
    private final VolumeService volumeService;

    public MesocycleService(ProgramRepository programRepository, VolumeService volumeService) {
        this.programRepository = programRepository;
        this.volumeService = volumeService;
    }

    public MesocycleDto generate(CreateMesocycleDto request) {
        Program program = programRepository.findById(request.programId())
                .orElseThrow(() -> new IllegalArgumentException("Program not found: " + request.programId()));

        List<UUID> routineIds = program.getRoutines().stream()
                .map(r -> r.getId())
                .toList();

        double startingMultiplier = request.startingMultiplierPercent() / 100.0;
        double weeklyIncrement = request.weeklyIncrementPercent() / 100.0;

        List<MesocycleWeekDto> weekPlan = new ArrayList<>();

        int totalWeeks = request.weeks();
        int trainingWeeks = request.includeDeload() ? totalWeeks - 1 : totalWeeks;

        for (int week = 1; week <= trainingWeeks; week++) {
            double multiplier = startingMultiplier + (week - 1) * weeklyIncrement;
            List<MuscleGroupVolumeDto> projectedVolume = volumeService.calculateForWeek(routineIds, multiplier);
            weekPlan.add(new MesocycleWeekDto(week, multiplier, false, projectedVolume));
        }

        if (request.includeDeload()) {
            double deloadMultiplier = startingMultiplier * 0.5;
            List<MuscleGroupVolumeDto> deloadVolume = volumeService.calculateForWeek(routineIds, deloadMultiplier);
            weekPlan.add(new MesocycleWeekDto(totalWeeks, deloadMultiplier, true, deloadVolume));
        }

        return new MesocycleDto(
                UUID.randomUUID(),
                program.getId(),
                program.getName(),
                totalWeeks,
                startingMultiplier,
                weeklyIncrement,
                request.includeDeload(),
                weekPlan
        );
    }
}
