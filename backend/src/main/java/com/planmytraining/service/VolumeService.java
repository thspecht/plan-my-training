package com.planmytraining.service;

import com.planmytraining.dto.MuscleGroupVolumeDto;
import com.planmytraining.model.MuscleGroup;
import com.planmytraining.model.Routine;
import com.planmytraining.model.RoutineExercise;
import com.planmytraining.repository.RoutineRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class VolumeService {

    private final RoutineRepository routineRepository;

    public VolumeService(RoutineRepository routineRepository) {
        this.routineRepository = routineRepository;
    }

    public List<MuscleGroupVolumeDto> calculateForRoutine(UUID routineId) {
        Routine routine = routineRepository.findById(routineId)
                .orElseThrow(() -> new IllegalArgumentException("Routine not found: " + routineId));

        Map<MuscleGroup, Double> volumeMap = new EnumMap<>(MuscleGroup.class);

        for (RoutineExercise re : routine.getExercises()) {
            double totalSets = re.getSets();

            re.getExercise().getMuscleGroups().forEach(emg -> {
                double effectiveVolume = totalSets * (emg.getEffectiveness().getPercent() / 100.0);
                volumeMap.merge(emg.getMuscleGroup(), effectiveVolume, Double::sum);
            });
        }

        return volumeMap.entrySet().stream()
                .map(entry -> new MuscleGroupVolumeDto(entry.getKey(), entry.getValue()))
                .sorted((a, b) -> Double.compare(b.volume(), a.volume()))
                .toList();
    }

    public List<MuscleGroupVolumeDto> calculateForWeek(List<UUID> routineIds) {
        return calculateForWeek(routineIds, 1.0);
    }

    public List<MuscleGroupVolumeDto> calculateForWeek(List<UUID> routineIds, double multiplier) {
        Map<MuscleGroup, Double> weeklyVolumeMap = new EnumMap<>(MuscleGroup.class);

        for (UUID routineId : routineIds) {
            List<MuscleGroupVolumeDto> routineVolume = calculateForRoutine(routineId);
            for (MuscleGroupVolumeDto vol : routineVolume) {
                weeklyVolumeMap.merge(vol.muscleGroup(), vol.volume() * multiplier, Double::sum);
            }
        }

        return weeklyVolumeMap.entrySet().stream()
                .map(entry -> new MuscleGroupVolumeDto(entry.getKey(), entry.getValue()))
                .sorted((a, b) -> Double.compare(b.volume(), a.volume()))
                .toList();
    }
}
