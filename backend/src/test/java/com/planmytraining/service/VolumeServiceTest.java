package com.planmytraining.service;

import com.planmytraining.dto.MuscleGroupVolumeDto;
import com.planmytraining.model.Effectiveness;
import com.planmytraining.model.Exercise;
import com.planmytraining.model.MuscleGroup;
import com.planmytraining.model.Routine;
import com.planmytraining.repository.RoutineRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class VolumeServiceTest {

    @Mock
    private RoutineRepository routineRepository;

    @InjectMocks
    private VolumeService volumeService;

    @Test
    void calculateForRoutine_singleExercise() {
        UUID routineId = UUID.randomUUID();

        Exercise benchPress = new Exercise("Bench Press");
        benchPress.addMuscleGroup(MuscleGroup.CHEST, Effectiveness.FULL);
        benchPress.addMuscleGroup(MuscleGroup.FRONT_DELT, Effectiveness.HIGH);
        benchPress.addMuscleGroup(MuscleGroup.TRICEPS, Effectiveness.MEDIUM);

        Routine routine = new Routine("Push Day");
        routine.addExercise(benchPress, 4, 8);

        when(routineRepository.findById(routineId)).thenReturn(Optional.of(routine));

        List<MuscleGroupVolumeDto> result = volumeService.calculateForRoutine(routineId);

        // 4 sets * 100% = 4.0 effective sets for chest
        assertEquals(4.0, findVolume(result, MuscleGroup.CHEST), 0.001);
        // 4 sets * 75% = 3.0 effective sets for front delt
        assertEquals(3.0, findVolume(result, MuscleGroup.FRONT_DELT), 0.001);
        // 4 sets * 50% = 2.0 effective sets for triceps
        assertEquals(2.0, findVolume(result, MuscleGroup.TRICEPS), 0.001);
    }

    @Test
    void calculateForRoutine_multipleExercisesAccumulate() {
        UUID routineId = UUID.randomUUID();

        Exercise benchPress = new Exercise("Bench Press");
        benchPress.addMuscleGroup(MuscleGroup.CHEST, Effectiveness.FULL);
        benchPress.addMuscleGroup(MuscleGroup.TRICEPS, Effectiveness.MEDIUM);

        Exercise ohp = new Exercise("Overhead Press");
        ohp.addMuscleGroup(MuscleGroup.FRONT_DELT, Effectiveness.FULL);
        ohp.addMuscleGroup(MuscleGroup.TRICEPS, Effectiveness.HIGH);

        Routine routine = new Routine("Push Day");
        routine.addExercise(benchPress, 4, 8);
        routine.addExercise(ohp, 3, 10);

        when(routineRepository.findById(routineId)).thenReturn(Optional.of(routine));

        List<MuscleGroupVolumeDto> result = volumeService.calculateForRoutine(routineId);

        // Chest: 4 sets * 100% = 4.0
        assertEquals(4.0, findVolume(result, MuscleGroup.CHEST), 0.001);
        // Front delt: 3 sets * 100% = 3.0
        assertEquals(3.0, findVolume(result, MuscleGroup.FRONT_DELT), 0.001);
        // Triceps: (4 * 50%) + (3 * 75%) = 2.0 + 2.25 = 4.25
        assertEquals(4.25, findVolume(result, MuscleGroup.TRICEPS), 0.001);
    }

    @Test
    void calculateForRoutine_emptyRoutine() {
        UUID routineId = UUID.randomUUID();

        Routine routine = new Routine("Empty");
        when(routineRepository.findById(routineId)).thenReturn(Optional.of(routine));

        List<MuscleGroupVolumeDto> result = volumeService.calculateForRoutine(routineId);

        assertTrue(result.isEmpty());
    }

    @Test
    void calculateForWeek_combinesMultipleRoutines() {
        UUID pushDayId = UUID.randomUUID();
        UUID legDayId = UUID.randomUUID();

        Exercise benchPress = new Exercise("Bench Press");
        benchPress.addMuscleGroup(MuscleGroup.CHEST, Effectiveness.FULL);

        Exercise squat = new Exercise("Squat");
        squat.addMuscleGroup(MuscleGroup.QUADS, Effectiveness.FULL);

        Routine pushDay = new Routine("Push Day");
        pushDay.addExercise(benchPress, 4, 8);

        Routine legDay = new Routine("Leg Day");
        legDay.addExercise(squat, 5, 5);

        when(routineRepository.findById(pushDayId)).thenReturn(Optional.of(pushDay));
        when(routineRepository.findById(legDayId)).thenReturn(Optional.of(legDay));

        List<MuscleGroupVolumeDto> result = volumeService.calculateForWeek(List.of(pushDayId, legDayId));

        assertEquals(4.0, findVolume(result, MuscleGroup.CHEST), 0.001);
        assertEquals(5.0, findVolume(result, MuscleGroup.QUADS), 0.001);
    }

    private double findVolume(List<MuscleGroupVolumeDto> volumes, MuscleGroup group) {
        return volumes.stream()
                .filter(v -> v.muscleGroup() == group)
                .findFirst()
                .map(MuscleGroupVolumeDto::volume)
                .orElse(0.0);
    }
}
