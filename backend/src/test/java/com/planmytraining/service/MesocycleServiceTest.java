package com.planmytraining.service;

import com.planmytraining.dto.CreateMesocycleDto;
import com.planmytraining.dto.MesocycleDto;
import com.planmytraining.dto.MuscleGroupVolumeDto;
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
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MesocycleServiceTest {

    @Mock
    private ProgramRepository programRepository;

    @Mock
    private VolumeService volumeService;

    @InjectMocks
    private MesocycleService mesocycleService;

    @Test
    void generate_basicMesocycle_returnsCorrectWeekCount() {
        UUID programId = UUID.randomUUID();
        Program program = createProgramWithRoutine("Test Program");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList(), anyDouble()))
                .thenReturn(List.of(new MuscleGroupVolumeDto(MuscleGroup.CHEST, 10.0)));

        CreateMesocycleDto request = new CreateMesocycleDto(programId, 4, 100, 10, false);
        MesocycleDto result = mesocycleService.generate(request);

        assertEquals(4, result.weeks());
        assertEquals(4, result.weekPlan().size());
        assertFalse(result.includeDeload());
    }

    @Test
    void generate_withDeload_addsDeloadWeek() {
        UUID programId = UUID.randomUUID();
        Program program = createProgramWithRoutine("Test Program");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList(), anyDouble()))
                .thenReturn(List.of(new MuscleGroupVolumeDto(MuscleGroup.CHEST, 10.0)));

        CreateMesocycleDto request = new CreateMesocycleDto(programId, 4, 100, 10, true);
        MesocycleDto result = mesocycleService.generate(request);

        assertEquals(4, result.weeks());
        assertEquals(4, result.weekPlan().size());
        assertTrue(result.includeDeload());
        assertTrue(result.weekPlan().get(3).isDeload());
    }

    @Test
    void generate_multiplierProgressesWeekly() {
        UUID programId = UUID.randomUUID();
        Program program = createProgramWithRoutine("Test Program");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList(), anyDouble()))
                .thenReturn(List.of(new MuscleGroupVolumeDto(MuscleGroup.CHEST, 10.0)));

        CreateMesocycleDto request = new CreateMesocycleDto(programId, 4, 100, 10, false);
        MesocycleDto result = mesocycleService.generate(request);

        assertEquals(1.0, result.weekPlan().get(0).volumeMultiplier(), 0.001);
        assertEquals(1.1, result.weekPlan().get(1).volumeMultiplier(), 0.001);
        assertEquals(1.2, result.weekPlan().get(2).volumeMultiplier(), 0.001);
        assertEquals(1.3, result.weekPlan().get(3).volumeMultiplier(), 0.001);
    }

    @Test
    void generate_deloadMultiplierIs50PercentOfStarting() {
        UUID programId = UUID.randomUUID();
        Program program = createProgramWithRoutine("Test Program");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList(), anyDouble()))
                .thenReturn(List.of(new MuscleGroupVolumeDto(MuscleGroup.CHEST, 10.0)));

        CreateMesocycleDto request = new CreateMesocycleDto(programId, 4, 100, 10, true);
        MesocycleDto result = mesocycleService.generate(request);

        assertEquals(0.5, result.weekPlan().get(3).volumeMultiplier(), 0.001);
    }

    @Test
    void generate_customStartingMultiplier() {
        UUID programId = UUID.randomUUID();
        Program program = createProgramWithRoutine("Test Program");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList(), anyDouble()))
                .thenReturn(List.of(new MuscleGroupVolumeDto(MuscleGroup.CHEST, 10.0)));

        CreateMesocycleDto request = new CreateMesocycleDto(programId, 3, 80, 10, false);
        MesocycleDto result = mesocycleService.generate(request);

        assertEquals(0.8, result.weekPlan().get(0).volumeMultiplier(), 0.001);
        assertEquals(0.9, result.weekPlan().get(1).volumeMultiplier(), 0.001);
        assertEquals(1.0, result.weekPlan().get(2).volumeMultiplier(), 0.001);
    }

    @Test
    void generate_returnsProgramMetadata() {
        UUID programId = UUID.randomUUID();
        Program program = createProgramWithRoutine("My PPL");
        setId(program, programId);

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList(), anyDouble()))
                .thenReturn(List.of(new MuscleGroupVolumeDto(MuscleGroup.CHEST, 10.0)));

        CreateMesocycleDto request = new CreateMesocycleDto(programId, 4, 100, 10, false);
        MesocycleDto result = mesocycleService.generate(request);

        assertNotNull(result.id());
        assertEquals(programId, result.programId());
        assertEquals("My PPL", result.programName());
        assertEquals(1.0, result.startingMultiplier(), 0.001);
        assertEquals(0.1, result.weeklyIncrement(), 0.001);
    }

    @Test
    void generate_programNotFound_throwsException() {
        UUID programId = UUID.randomUUID();
        when(programRepository.findById(programId)).thenReturn(Optional.empty());

        CreateMesocycleDto request = new CreateMesocycleDto(programId, 4, 100, 10, false);

        assertThrows(IllegalArgumentException.class, () -> mesocycleService.generate(request));
    }

    @Test
    void generate_projectedVolumeIncludedInWeeks() {
        UUID programId = UUID.randomUUID();
        Program program = createProgramWithRoutine("Test Program");

        when(programRepository.findById(programId)).thenReturn(Optional.of(program));
        when(volumeService.calculateForWeek(anyList(), anyDouble()))
                .thenReturn(List.of(
                        new MuscleGroupVolumeDto(MuscleGroup.CHEST, 12.0),
                        new MuscleGroupVolumeDto(MuscleGroup.TRICEPS, 6.0)
                ));

        CreateMesocycleDto request = new CreateMesocycleDto(programId, 2, 100, 10, false);
        MesocycleDto result = mesocycleService.generate(request);

        assertNotNull(result.weekPlan().get(0).projectedVolume());
        assertEquals(2, result.weekPlan().get(0).projectedVolume().size());
    }

    private Program createProgramWithRoutine(String name) {
        Program program = new Program(name);
        Exercise exercise = new Exercise("Bench Press");
        exercise.addMuscleGroup(MuscleGroup.CHEST, Effectiveness.FULL);
        Routine routine = new Routine("Push Day");
        routine.addExercise(exercise, 4, 8);
        program.addRoutine(routine);
        return program;
    }

    private void setId(Program program, UUID id) {
        try {
            java.lang.reflect.Field field = Program.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(program, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
