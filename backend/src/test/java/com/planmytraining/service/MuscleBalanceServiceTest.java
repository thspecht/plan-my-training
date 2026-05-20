package com.planmytraining.service;

import com.planmytraining.dto.MuscleBalanceDto;
import com.planmytraining.dto.MuscleGroupVolumeDto;
import com.planmytraining.dto.VolumeLandmarkDto;
import com.planmytraining.model.Effectiveness;
import com.planmytraining.model.Exercise;
import com.planmytraining.model.MuscleGroup;
import com.planmytraining.model.Program;
import com.planmytraining.model.Routine;
import com.planmytraining.repository.ProgramRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MuscleBalanceServiceTest {

    @Mock
    private ProgramRepository programRepository;

    @Mock
    private VolumeService volumeService;

    @Mock
    private VolumeLandmarkService landmarkService;

    @InjectMocks
    private MuscleBalanceService muscleBalanceService;

    @Test
    void analyze_balancedProgram_noWarnings() {
        UUID programId = UUID.randomUUID();
        Program program = createProgram("Balanced");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList())).thenReturn(List.of(
                new MuscleGroupVolumeDto(MuscleGroup.CHEST, 10.0),
                new MuscleGroupVolumeDto(MuscleGroup.FRONT_DELT, 8.0),
                new MuscleGroupVolumeDto(MuscleGroup.SIDE_DELT, 8.0),
                new MuscleGroupVolumeDto(MuscleGroup.TRICEPS, 8.0),
                new MuscleGroupVolumeDto(MuscleGroup.BACK, 10.0),
                new MuscleGroupVolumeDto(MuscleGroup.LATS, 10.0),
                new MuscleGroupVolumeDto(MuscleGroup.BICEPS, 8.0),
                new MuscleGroupVolumeDto(MuscleGroup.REAR_DELT, 8.0),
                new MuscleGroupVolumeDto(MuscleGroup.QUADS, 16.0),
                new MuscleGroupVolumeDto(MuscleGroup.HAMSTRINGS, 12.0),
                new MuscleGroupVolumeDto(MuscleGroup.GLUTES, 12.0),
                new MuscleGroupVolumeDto(MuscleGroup.CALVES, 10.0)
        ));
        when(landmarkService.getAllLandmarks()).thenReturn(List.of(
                new VolumeLandmarkDto(MuscleGroup.CHEST, 8, 14, 20),
                new VolumeLandmarkDto(MuscleGroup.FRONT_DELT, 4, 10, 16),
                new VolumeLandmarkDto(MuscleGroup.SIDE_DELT, 6, 14, 22),
                new VolumeLandmarkDto(MuscleGroup.TRICEPS, 4, 10, 14),
                new VolumeLandmarkDto(MuscleGroup.BACK, 8, 14, 20),
                new VolumeLandmarkDto(MuscleGroup.LATS, 8, 14, 20),
                new VolumeLandmarkDto(MuscleGroup.BICEPS, 4, 10, 16),
                new VolumeLandmarkDto(MuscleGroup.REAR_DELT, 6, 12, 18),
                new VolumeLandmarkDto(MuscleGroup.QUADS, 6, 12, 18),
                new VolumeLandmarkDto(MuscleGroup.HAMSTRINGS, 4, 10, 16),
                new VolumeLandmarkDto(MuscleGroup.GLUTES, 4, 10, 16),
                new VolumeLandmarkDto(MuscleGroup.CALVES, 6, 10, 16)
        ));

        MuscleBalanceDto result = muscleBalanceService.analyze(programId);

        assertTrue(result.warnings().isEmpty());
    }

    @Test
    void analyze_pushHeavy_generatesHighWarning() {
        UUID programId = UUID.randomUUID();
        Program program = createProgram("Push Heavy");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList())).thenReturn(List.of(
                new MuscleGroupVolumeDto(MuscleGroup.CHEST, 20.0),
                new MuscleGroupVolumeDto(MuscleGroup.FRONT_DELT, 10.0),
                new MuscleGroupVolumeDto(MuscleGroup.TRICEPS, 8.0),
                new MuscleGroupVolumeDto(MuscleGroup.BACK, 5.0),
                new MuscleGroupVolumeDto(MuscleGroup.LATS, 3.0),
                new MuscleGroupVolumeDto(MuscleGroup.BICEPS, 4.0)
        ));
        when(landmarkService.getAllLandmarks()).thenReturn(List.of());

        MuscleBalanceDto result = muscleBalanceService.analyze(programId);

        // Push = 20 + 10 + 0 (side_delt) + 8 = 38, Pull = 5 + 3 + 0 (rear_delt) + 4 + 0 (traps) = 12
        // Ratio = 38/12 = 3.17 → HIGH warning
        assertTrue(result.warnings().stream()
                .anyMatch(w -> "HIGH".equals(w.severity()) && "PUSH_PULL".equals(w.muscleGroup())));
    }

    @Test
    void analyze_slightPushDominance_generatesMediumWarning() {
        UUID programId = UUID.randomUUID();
        Program program = createProgram("Slight Push");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList())).thenReturn(List.of(
                new MuscleGroupVolumeDto(MuscleGroup.CHEST, 12.0),
                new MuscleGroupVolumeDto(MuscleGroup.TRICEPS, 6.0),
                new MuscleGroupVolumeDto(MuscleGroup.BACK, 10.0),
                new MuscleGroupVolumeDto(MuscleGroup.BICEPS, 4.0)
        ));
        when(landmarkService.getAllLandmarks()).thenReturn(List.of());

        MuscleBalanceDto result = muscleBalanceService.analyze(programId);

        // Push = 12 + 0 + 0 + 6 = 18, Pull = 10 + 0 + 0 + 4 + 0 = 14
        // Ratio = 18/14 = 1.29 → MEDIUM warning (>1.2)
        assertTrue(result.warnings().stream()
                .anyMatch(w -> "MEDIUM".equals(w.severity()) && "PUSH_PULL".equals(w.muscleGroup())));
    }

    @Test
    void analyze_upperHeavy_generatesUpperLowerWarning() {
        UUID programId = UUID.randomUUID();
        Program program = createProgram("Upper Heavy");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList())).thenReturn(List.of(
                new MuscleGroupVolumeDto(MuscleGroup.CHEST, 14.0),
                new MuscleGroupVolumeDto(MuscleGroup.BACK, 14.0),
                new MuscleGroupVolumeDto(MuscleGroup.BICEPS, 8.0),
                new MuscleGroupVolumeDto(MuscleGroup.TRICEPS, 8.0),
                new MuscleGroupVolumeDto(MuscleGroup.QUADS, 6.0),
                new MuscleGroupVolumeDto(MuscleGroup.HAMSTRINGS, 4.0)
        ));
        when(landmarkService.getAllLandmarks()).thenReturn(List.of());

        MuscleBalanceDto result = muscleBalanceService.analyze(programId);

        // Upper = 14 + 14 + 8 + 8 = 44, Lower = 6 + 4 = 10
        // Ratio = 44/10 = 4.4 → HIGH warning (>2.0)
        assertTrue(result.warnings().stream()
                .anyMatch(w -> "HIGH".equals(w.severity()) && "UPPER_LOWER".equals(w.muscleGroup())));
    }

    @Test
    void analyze_belowMev_warnsForMuscleGroup() {
        UUID programId = UUID.randomUUID();
        Program program = createProgram("Low Volume");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList())).thenReturn(List.of(
                new MuscleGroupVolumeDto(MuscleGroup.CHEST, 3.0)
        ));
        when(landmarkService.getAllLandmarks()).thenReturn(List.of(
                new VolumeLandmarkDto(MuscleGroup.CHEST, 8, 14, 20)
        ));

        MuscleBalanceDto result = muscleBalanceService.analyze(programId);

        assertTrue(result.warnings().stream()
                .anyMatch(w -> "MEDIUM".equals(w.severity()) && MuscleGroup.CHEST.name().equals(w.muscleGroup())));
    }

    @Test
    void analyze_aboveMrv_warnsForMuscleGroup() {
        UUID programId = UUID.randomUUID();
        Program program = createProgram("Too Much Chest");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList())).thenReturn(List.of(
                new MuscleGroupVolumeDto(MuscleGroup.CHEST, 25.0)
        ));
        when(landmarkService.getAllLandmarks()).thenReturn(List.of(
                new VolumeLandmarkDto(MuscleGroup.CHEST, 8, 14, 20)
        ));

        MuscleBalanceDto result = muscleBalanceService.analyze(programId);

        assertTrue(result.warnings().stream()
                .anyMatch(w -> "HIGH".equals(w.severity()) && MuscleGroup.CHEST.name().equals(w.muscleGroup())));
    }

    @Test
    void analyze_programNotFound_throwsException() {
        UUID programId = UUID.randomUUID();
        when(programRepository.findById(programId)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> muscleBalanceService.analyze(programId));
    }

    @Test
    void analyze_returnsRatiosRoundedToTwoDecimals() {
        UUID programId = UUID.randomUUID();
        Program program = createProgram("Ratio Test");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList())).thenReturn(List.of(
                new MuscleGroupVolumeDto(MuscleGroup.CHEST, 10.0),
                new MuscleGroupVolumeDto(MuscleGroup.TRICEPS, 5.0),
                new MuscleGroupVolumeDto(MuscleGroup.BACK, 9.0),
                new MuscleGroupVolumeDto(MuscleGroup.BICEPS, 4.0),
                new MuscleGroupVolumeDto(MuscleGroup.QUADS, 12.0),
                new MuscleGroupVolumeDto(MuscleGroup.HAMSTRINGS, 8.0)
        ));
        when(landmarkService.getAllLandmarks()).thenReturn(List.of());

        MuscleBalanceDto result = muscleBalanceService.analyze(programId);

        // Push = CHEST(10) + TRICEPS(5) = 15, Pull = BACK(9) + BICEPS(4) = 13
        // ratio = 15/13 = 1.153... rounds to 1.15
        assertEquals(1.15, result.pushPullRatio(), 0.001);
        // Upper = CHEST(10) + BACK(9) + BICEPS(4) + TRICEPS(5) = 28
        // Lower = QUADS(12) + HAMSTRINGS(8) = 20
        // ratio = 28/20 = 1.4
        assertEquals(1.4, result.upperLowerRatio(), 0.001);
    }

    private Program createProgram(String name) {
        Program program = new Program(name);
        Exercise exercise = new Exercise("Bench Press");
        exercise.addMuscleGroup(MuscleGroup.CHEST, Effectiveness.FULL);
        Routine routine = new Routine("Push Day");
        routine.addExercise(exercise, 4, 8);
        program.addRoutine(routine);
        return program;
    }
}
