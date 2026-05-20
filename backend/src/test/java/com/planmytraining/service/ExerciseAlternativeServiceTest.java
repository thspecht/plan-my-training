package com.planmytraining.service;

import com.planmytraining.dto.ExerciseAlternativeDto;
import com.planmytraining.model.Effectiveness;
import com.planmytraining.model.Equipment;
import com.planmytraining.model.Exercise;
import com.planmytraining.model.MuscleGroup;
import com.planmytraining.repository.ExerciseRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ExerciseAlternativeServiceTest {

    @Mock
    private ExerciseRepository exerciseRepository;

    @InjectMocks
    private ExerciseService exerciseService;

    private Exercise benchPress;
    private Exercise inclineBenchPress;
    private Exercise squat;

    @BeforeEach
    void setUp() {
        benchPress = new Exercise("Bench Press", Equipment.BARBELL);
        benchPress.addMuscleGroup(MuscleGroup.CHEST, Effectiveness.FULL);
        benchPress.addMuscleGroup(MuscleGroup.FRONT_DELT, Effectiveness.MEDIUM);
        benchPress.addMuscleGroup(MuscleGroup.TRICEPS, Effectiveness.MEDIUM);

        inclineBenchPress = new Exercise("Incline Bench Press", Equipment.BARBELL);
        inclineBenchPress.addMuscleGroup(MuscleGroup.CHEST, Effectiveness.HIGH);
        inclineBenchPress.addMuscleGroup(MuscleGroup.FRONT_DELT, Effectiveness.HIGH);
        inclineBenchPress.addMuscleGroup(MuscleGroup.TRICEPS, Effectiveness.MEDIUM);

        squat = new Exercise("Squat", Equipment.BARBELL);
        squat.addMuscleGroup(MuscleGroup.QUADS, Effectiveness.FULL);
        squat.addMuscleGroup(MuscleGroup.GLUTES, Effectiveness.HIGH);
        squat.addMuscleGroup(MuscleGroup.HAMSTRINGS, Effectiveness.MEDIUM);
    }

    @Test
    void calculateSimilarity_identicalMuscleProfile_returnsHighScore() {
        Map<MuscleGroup, Integer> sourceProfile = exerciseService.buildMuscleProfile(benchPress);
        double score = exerciseService.calculateSimilarity(sourceProfile, inclineBenchPress, benchPress);

        assertTrue(score > 0.9, "Exercises with very similar profiles should have score > 0.9, got: " + score);
    }

    @Test
    void calculateSimilarity_noOverlap_returnsZeroWithoutEquipmentBonus() {
        Exercise legPress = new Exercise("Leg Press", Equipment.MACHINE);
        legPress.addMuscleGroup(MuscleGroup.QUADS, Effectiveness.FULL);
        legPress.addMuscleGroup(MuscleGroup.GLUTES, Effectiveness.HIGH);
        legPress.addMuscleGroup(MuscleGroup.HAMSTRINGS, Effectiveness.MEDIUM);

        Map<MuscleGroup, Integer> sourceProfile = exerciseService.buildMuscleProfile(benchPress);
        double score = exerciseService.calculateSimilarity(sourceProfile, legPress, benchPress);

        assertEquals(0.0, score, 0.001);
    }

    @Test
    void calculateSimilarity_sameEquipment_givesBonus() {
        Exercise dbBenchPress = new Exercise("DB Bench Press", Equipment.DUMBBELL);
        dbBenchPress.addMuscleGroup(MuscleGroup.CHEST, Effectiveness.FULL);
        dbBenchPress.addMuscleGroup(MuscleGroup.FRONT_DELT, Effectiveness.MEDIUM);
        dbBenchPress.addMuscleGroup(MuscleGroup.TRICEPS, Effectiveness.MEDIUM);

        Map<MuscleGroup, Integer> sourceProfile = exerciseService.buildMuscleProfile(benchPress);

        double scoreWithSameEquipment = exerciseService.calculateSimilarity(sourceProfile, inclineBenchPress, benchPress);
        double scoreWithDifferentEquipment = exerciseService.calculateSimilarity(sourceProfile, dbBenchPress, benchPress);

        assertTrue(scoreWithSameEquipment > scoreWithDifferentEquipment,
                "Same equipment should give higher score");
    }

    @Test
    void calculateSimilarity_scoreCappedAtOne() {
        Exercise identical = new Exercise("Clone", Equipment.BARBELL);
        identical.addMuscleGroup(MuscleGroup.CHEST, Effectiveness.FULL);
        identical.addMuscleGroup(MuscleGroup.FRONT_DELT, Effectiveness.MEDIUM);
        identical.addMuscleGroup(MuscleGroup.TRICEPS, Effectiveness.MEDIUM);

        Map<MuscleGroup, Integer> sourceProfile = exerciseService.buildMuscleProfile(benchPress);
        double score = exerciseService.calculateSimilarity(sourceProfile, identical, benchPress);

        assertTrue(score <= 1.0, "Score must never exceed 1.0, got: " + score);
    }

    @Test
    void findAlternatives_excludesSourceExercise() throws Exception {
        var idField = Exercise.class.getDeclaredField("id");
        idField.setAccessible(true);
        UUID benchId = UUID.randomUUID();
        UUID inclineId = UUID.randomUUID();
        UUID squatId = UUID.randomUUID();
        idField.set(benchPress, benchId);
        idField.set(inclineBenchPress, inclineId);
        idField.set(squat, squatId);

        when(exerciseRepository.findById(benchId)).thenReturn(Optional.of(benchPress));
        when(exerciseRepository.findAll()).thenReturn(List.of(benchPress, inclineBenchPress, squat));

        List<ExerciseAlternativeDto> alternatives = exerciseService.findAlternatives(benchId);

        assertTrue(alternatives.stream().noneMatch(alt -> alt.exercise().id().equals(benchId)),
                "Source exercise must not appear in alternatives");
    }

    @Test
    void findAlternatives_orderedByDescendingSimilarity() throws Exception {
        var idField = Exercise.class.getDeclaredField("id");
        idField.setAccessible(true);
        UUID benchId = UUID.randomUUID();
        UUID inclineId = UUID.randomUUID();
        UUID squatId = UUID.randomUUID();
        idField.set(benchPress, benchId);
        idField.set(inclineBenchPress, inclineId);
        idField.set(squat, squatId);

        when(exerciseRepository.findById(benchId)).thenReturn(Optional.of(benchPress));
        when(exerciseRepository.findAll()).thenReturn(List.of(benchPress, inclineBenchPress, squat));

        List<ExerciseAlternativeDto> alternatives = exerciseService.findAlternatives(benchId);

        for (int i = 0; i < alternatives.size() - 1; i++) {
            assertTrue(alternatives.get(i).similarityScore() >= alternatives.get(i + 1).similarityScore(),
                    "Alternatives must be ordered by descending score");
        }
    }

    @Test
    void findAlternatives_limitedToFive() throws Exception {
        var idField = Exercise.class.getDeclaredField("id");
        idField.setAccessible(true);
        UUID benchId = UUID.randomUUID();
        idField.set(benchPress, benchId);

        List<Exercise> candidates = new java.util.ArrayList<>();
        candidates.add(benchPress);
        for (int i = 0; i < 10; i++) {
            Exercise ex = new Exercise("Variant " + i, Equipment.BARBELL);
            ex.addMuscleGroup(MuscleGroup.CHEST, Effectiveness.HIGH);
            ex.addMuscleGroup(MuscleGroup.TRICEPS, Effectiveness.LOW);
            UUID eid = UUID.randomUUID();
            idField.set(ex, eid);
            candidates.add(ex);
        }

        when(exerciseRepository.findById(benchId)).thenReturn(Optional.of(benchPress));
        when(exerciseRepository.findAll()).thenReturn(candidates);

        List<ExerciseAlternativeDto> alternatives = exerciseService.findAlternatives(benchId);

        assertTrue(alternatives.size() <= 5, "Should return at most 5 alternatives, got: " + alternatives.size());
    }
}
