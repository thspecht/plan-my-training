package com.planmytraining.service;

import com.planmytraining.dto.BalanceWarningDto;
import com.planmytraining.dto.MuscleBalanceDto;
import com.planmytraining.dto.MuscleGroupVolumeDto;
import com.planmytraining.dto.VolumeLandmarkDto;
import com.planmytraining.model.MuscleGroup;
import com.planmytraining.model.Program;
import com.planmytraining.repository.ProgramRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class MuscleBalanceService {

    private static final Set<MuscleGroup> PUSH_MUSCLES = Set.of(
            MuscleGroup.CHEST, MuscleGroup.FRONT_DELT, MuscleGroup.SIDE_DELT, MuscleGroup.TRICEPS
    );
    private static final Set<MuscleGroup> PULL_MUSCLES = Set.of(
            MuscleGroup.BACK, MuscleGroup.LATS, MuscleGroup.REAR_DELT, MuscleGroup.BICEPS, MuscleGroup.TRAPS
    );
    private static final Set<MuscleGroup> UPPER_MUSCLES = Set.of(
            MuscleGroup.CHEST, MuscleGroup.BACK, MuscleGroup.LATS,
            MuscleGroup.FRONT_DELT, MuscleGroup.SIDE_DELT, MuscleGroup.REAR_DELT,
            MuscleGroup.BICEPS, MuscleGroup.TRICEPS, MuscleGroup.TRAPS, MuscleGroup.FOREARMS
    );
    private static final Set<MuscleGroup> LOWER_MUSCLES = Set.of(
            MuscleGroup.QUADS, MuscleGroup.HAMSTRINGS, MuscleGroup.GLUTES, MuscleGroup.CALVES
    );

    private final ProgramRepository programRepository;
    private final VolumeService volumeService;
    private final VolumeLandmarkService landmarkService;

    public MuscleBalanceService(ProgramRepository programRepository, VolumeService volumeService, VolumeLandmarkService landmarkService) {
        this.programRepository = programRepository;
        this.volumeService = volumeService;
        this.landmarkService = landmarkService;
    }

    public MuscleBalanceDto analyze(UUID programId) {
        Program program = programRepository.findById(programId)
                .orElseThrow(() -> new IllegalArgumentException("Program not found: " + programId));

        List<UUID> routineIds = program.getRoutines().stream()
                .map(r -> r.getId())
                .toList();

        List<MuscleGroupVolumeDto> volumes = volumeService.calculateForWeek(routineIds);

        Map<MuscleGroup, Double> volumeMap = new EnumMap<>(MuscleGroup.class);
        for (MuscleGroupVolumeDto vol : volumes) {
            volumeMap.put(vol.muscleGroup(), vol.volume());
        }

        double pushVolume = PUSH_MUSCLES.stream().mapToDouble(mg -> volumeMap.getOrDefault(mg, 0.0)).sum();
        double pullVolume = PULL_MUSCLES.stream().mapToDouble(mg -> volumeMap.getOrDefault(mg, 0.0)).sum();
        double upperVolume = UPPER_MUSCLES.stream().mapToDouble(mg -> volumeMap.getOrDefault(mg, 0.0)).sum();
        double lowerVolume = LOWER_MUSCLES.stream().mapToDouble(mg -> volumeMap.getOrDefault(mg, 0.0)).sum();

        double pushPullRatio = pullVolume > 0 ? pushVolume / pullVolume : 0;
        double upperLowerRatio = lowerVolume > 0 ? upperVolume / lowerVolume : 0;

        List<BalanceWarningDto> warnings = generateWarnings(volumeMap, pushPullRatio, upperLowerRatio);

        return new MuscleBalanceDto(volumes, warnings, Math.round(pushPullRatio * 100.0) / 100.0, Math.round(upperLowerRatio * 100.0) / 100.0);
    }

    private List<BalanceWarningDto> generateWarnings(Map<MuscleGroup, Double> volumeMap, double pushPullRatio, double upperLowerRatio) {
        List<BalanceWarningDto> warnings = new ArrayList<>();

        if (pushPullRatio > 1.5) {
            warnings.add(new BalanceWarningDto("HIGH", "PUSH_PULL", "Push volume significantly exceeds pull volume (ratio: " + String.format("%.2f", pushPullRatio) + ":1). Consider adding more back/rear delt work."));
        } else if (pushPullRatio < 0.67) {
            warnings.add(new BalanceWarningDto("HIGH", "PUSH_PULL", "Pull volume significantly exceeds push volume (ratio: 1:" + String.format("%.2f", 1.0 / pushPullRatio) + "). Consider adding more chest/shoulder pressing."));
        } else if (pushPullRatio > 1.2) {
            warnings.add(new BalanceWarningDto("MEDIUM", "PUSH_PULL", "Push volume slightly exceeds pull volume (ratio: " + String.format("%.2f", pushPullRatio) + ":1). Ideally aim for 1:1 or slight pull dominance."));
        }

        if (upperLowerRatio > 2.0) {
            warnings.add(new BalanceWarningDto("HIGH", "UPPER_LOWER", "Upper body volume is more than double lower body (ratio: " + String.format("%.2f", upperLowerRatio) + ":1). Consider adding leg exercises."));
        } else if (upperLowerRatio > 1.5) {
            warnings.add(new BalanceWarningDto("MEDIUM", "UPPER_LOWER", "Upper body volume exceeds lower body (ratio: " + String.format("%.2f", upperLowerRatio) + ":1). Common but worth monitoring."));
        }

        Map<MuscleGroup, VolumeLandmarkDto> landmarks = new EnumMap<>(MuscleGroup.class);
        for (VolumeLandmarkDto l : landmarkService.getAllLandmarks()) {
            landmarks.put(l.muscleGroup(), l);
        }

        for (Map.Entry<MuscleGroup, Double> entry : volumeMap.entrySet()) {
            MuscleGroup mg = entry.getKey();
            double vol = entry.getValue();
            VolumeLandmarkDto landmark = landmarks.get(mg);
            if (landmark == null) continue;

            if (vol < landmark.mev()) {
                warnings.add(new BalanceWarningDto("MEDIUM", mg.name(), formatMuscleGroup(mg) + " volume (" + String.format("%.1f", vol) + " sets) is below MEV (" + String.format("%.0f", landmark.mev()) + "). May not provide enough stimulus for growth."));
            } else if (vol > landmark.mrv()) {
                warnings.add(new BalanceWarningDto("HIGH", mg.name(), formatMuscleGroup(mg) + " volume (" + String.format("%.1f", vol) + " sets) exceeds MRV (" + String.format("%.0f", landmark.mrv()) + "). Risk of overtraining — consider reducing volume."));
            }
        }

        return warnings;
    }

    private String formatMuscleGroup(MuscleGroup mg) {
        String name = mg.name().replace("_", " ");
        return name.substring(0, 1) + name.substring(1).toLowerCase();
    }
}
