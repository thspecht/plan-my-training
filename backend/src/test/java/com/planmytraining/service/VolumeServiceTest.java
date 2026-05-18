package com.planmytraining.service;

import com.planmytraining.dto.MuscleGroupVolumeDto;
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
        Exercise benchPress = new Exercise("Bench Press");
        benchPress.addMuscleGroup(MuscleGroup.CHEST, 100);
        benchPress.addMuscleGroup(MuscleGroup.FRONT_DELT, 60);
        benchPress.addMuscleGroup(MuscleGroup.TRICEPS, 40);

        Routine routine = new Routine("Push Day");
        routine.addExercise(benchPress, 4, 8);

        when(routineRepository.findById(1L)).thenReturn(Optional.of(routine));

        List<MuscleGroupVolumeDto> result = volumeService.calculateForRoutine(1L);

        // 4 sets * 100% = 4.0 effective sets for chest
        assertEquals(4.0, findVolume(result, MuscleGroup.CHEST), 0.001);
        // 4 sets * 60% = 2.4 effective sets for front delt
        assertEquals(2.4, findVolume(result, MuscleGroup.FRONT_DELT), 0.001);
        // 4 sets * 40% = 1.6 effective sets for triceps
        assertEquals(1.6, findVolume(result, MuscleGroup.TRICEPS), 0.001);
    }

    @Test
    void calculateForRoutine_multipleExercisesAccumulate() {
        Exercise benchPress = new Exercise("Bench Press");
        benchPress.addMuscleGroup(MuscleGroup.CHEST, 100);
        benchPress.addMuscleGroup(MuscleGroup.TRICEPS, 40);

        Exercise ohp = new Exercise("Overhead Press");
        ohp.addMuscleGroup(MuscleGroup.FRONT_DELT, 100);
        ohp.addMuscleGroup(MuscleGroup.TRICEPS, 60);

        Routine routine = new Routine("Push Day");
        routine.addExercise(benchPress, 4, 8);
        routine.addExercise(ohp, 3, 10);

        when(routineRepository.findById(1L)).thenReturn(Optional.of(routine));

        List<MuscleGroupVolumeDto> result = volumeService.calculateForRoutine(1L);

        // Chest: 4 sets * 100% = 4.0
        assertEquals(4.0, findVolume(result, MuscleGroup.CHEST), 0.001);
        // Front delt: 3 sets * 100% = 3.0
        assertEquals(3.0, findVolume(result, MuscleGroup.FRONT_DELT), 0.001);
        // Triceps: (4 * 40%) + (3 * 60%) = 1.6 + 1.8 = 3.4
        assertEquals(3.4, findVolume(result, MuscleGroup.TRICEPS), 0.001);
    }

    @Test
    void calculateForRoutine_emptyRoutine() {
        Routine routine = new Routine("Empty");
        when(routineRepository.findById(1L)).thenReturn(Optional.of(routine));

        List<MuscleGroupVolumeDto> result = volumeService.calculateForRoutine(1L);

        assertTrue(result.isEmpty());
    }

    @Test
    void calculateForWeek_combinesMultipleRoutines() {
        Exercise benchPress = new Exercise("Bench Press");
        benchPress.addMuscleGroup(MuscleGroup.CHEST, 100);

        Exercise squat = new Exercise("Squat");
        squat.addMuscleGroup(MuscleGroup.QUADS, 100);

        Routine pushDay = new Routine("Push Day");
        pushDay.addExercise(benchPress, 4, 8);

        Routine legDay = new Routine("Leg Day");
        legDay.addExercise(squat, 5, 5);

        when(routineRepository.findById(1L)).thenReturn(Optional.of(pushDay));
        when(routineRepository.findById(2L)).thenReturn(Optional.of(legDay));

        List<MuscleGroupVolumeDto> result = volumeService.calculateForWeek(List.of(1L, 2L));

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
