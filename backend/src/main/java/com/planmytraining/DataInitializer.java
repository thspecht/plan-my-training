package com.planmytraining;

import com.planmytraining.model.Effectiveness;
import com.planmytraining.model.Equipment;
import com.planmytraining.model.Exercise;
import com.planmytraining.model.MuscleGroup;
import com.planmytraining.repository.ExerciseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final ExerciseRepository exerciseRepository;

    public DataInitializer(ExerciseRepository exerciseRepository) {
        this.exerciseRepository = exerciseRepository;
    }

    @Override
    public void run(String... args) {
        if (exerciseRepository.count() > 0) {
            return;
        }

        createExercise("Bench Press", Equipment.BARBELL,
                MuscleGroup.CHEST, Effectiveness.FULL,
                MuscleGroup.FRONT_DELT, Effectiveness.HIGH,
                MuscleGroup.TRICEPS, Effectiveness.MEDIUM);

        createExercise("Incline Bench Press", Equipment.BARBELL,
                MuscleGroup.CHEST, Effectiveness.HIGH,
                MuscleGroup.FRONT_DELT, Effectiveness.HIGH,
                MuscleGroup.TRICEPS, Effectiveness.MEDIUM);

        createExercise("Overhead Press", Equipment.BARBELL,
                MuscleGroup.FRONT_DELT, Effectiveness.FULL,
                MuscleGroup.SIDE_DELT, Effectiveness.MEDIUM,
                MuscleGroup.TRICEPS, Effectiveness.HIGH);

        createExercise("Squat", Equipment.BARBELL,
                MuscleGroup.QUADS, Effectiveness.FULL,
                MuscleGroup.GLUTES, Effectiveness.HIGH,
                MuscleGroup.HAMSTRINGS, Effectiveness.MEDIUM,
                MuscleGroup.ABS, Effectiveness.LOW);

        createExercise("Deadlift", Equipment.BARBELL,
                MuscleGroup.HAMSTRINGS, Effectiveness.HIGH,
                MuscleGroup.GLUTES, Effectiveness.FULL,
                MuscleGroup.BACK, Effectiveness.HIGH,
                MuscleGroup.TRAPS, Effectiveness.MEDIUM,
                MuscleGroup.FOREARMS, Effectiveness.LOW);

        createExercise("Barbell Row", Equipment.BARBELL,
                MuscleGroup.LATS, Effectiveness.HIGH,
                MuscleGroup.BACK, Effectiveness.FULL,
                MuscleGroup.BICEPS, Effectiveness.HIGH,
                MuscleGroup.REAR_DELT, Effectiveness.MEDIUM);

        createExercise("Pull-Up", Equipment.BODYWEIGHT,
                MuscleGroup.LATS, Effectiveness.FULL,
                MuscleGroup.BICEPS, Effectiveness.HIGH,
                MuscleGroup.BACK, Effectiveness.HIGH,
                MuscleGroup.FOREARMS, Effectiveness.LOW);

        createExercise("Lateral Raise", Equipment.DUMBBELL,
                MuscleGroup.SIDE_DELT, Effectiveness.FULL);

        createExercise("Bicep Curl", Equipment.DUMBBELL,
                MuscleGroup.BICEPS, Effectiveness.FULL,
                MuscleGroup.FOREARMS, Effectiveness.LOW);

        createExercise("Tricep Pushdown", Equipment.CABLE,
                MuscleGroup.TRICEPS, Effectiveness.FULL);

        createExercise("Leg Curl", Equipment.MACHINE,
                MuscleGroup.HAMSTRINGS, Effectiveness.FULL);

        createExercise("Leg Extension", Equipment.MACHINE,
                MuscleGroup.QUADS, Effectiveness.FULL);

        createExercise("Calf Raise", Equipment.MACHINE,
                MuscleGroup.CALVES, Effectiveness.FULL);

        createExercise("Face Pull", Equipment.CABLE,
                MuscleGroup.REAR_DELT, Effectiveness.FULL,
                MuscleGroup.TRAPS, Effectiveness.MEDIUM,
                MuscleGroup.SIDE_DELT, Effectiveness.LOW);

        // --- Chest ---

        createExercise("Dumbbell Fly", Equipment.DUMBBELL,
                MuscleGroup.CHEST, Effectiveness.FULL,
                MuscleGroup.FRONT_DELT, Effectiveness.LOW);

        createExercise("Dip", Equipment.BODYWEIGHT,
                MuscleGroup.CHEST, Effectiveness.HIGH,
                MuscleGroup.TRICEPS, Effectiveness.HIGH,
                MuscleGroup.FRONT_DELT, Effectiveness.MEDIUM);

        createExercise("Cable Crossover", Equipment.CABLE,
                MuscleGroup.CHEST, Effectiveness.FULL);

        createExercise("Close-Grip Bench Press", Equipment.BARBELL,
                MuscleGroup.TRICEPS, Effectiveness.FULL,
                MuscleGroup.CHEST, Effectiveness.MEDIUM,
                MuscleGroup.FRONT_DELT, Effectiveness.MEDIUM);

        createExercise("Decline Bench Press", Equipment.BARBELL,
                MuscleGroup.CHEST, Effectiveness.FULL,
                MuscleGroup.TRICEPS, Effectiveness.MEDIUM,
                MuscleGroup.FRONT_DELT, Effectiveness.MEDIUM);

        // --- Back ---

        createExercise("Lat Pulldown", Equipment.CABLE,
                MuscleGroup.LATS, Effectiveness.FULL,
                MuscleGroup.BICEPS, Effectiveness.HIGH,
                MuscleGroup.BACK, Effectiveness.MEDIUM);

        createExercise("Seated Cable Row", Equipment.CABLE,
                MuscleGroup.BACK, Effectiveness.FULL,
                MuscleGroup.LATS, Effectiveness.HIGH,
                MuscleGroup.BICEPS, Effectiveness.MEDIUM,
                MuscleGroup.REAR_DELT, Effectiveness.LOW);

        createExercise("T-Bar Row", Equipment.BARBELL,
                MuscleGroup.BACK, Effectiveness.FULL,
                MuscleGroup.LATS, Effectiveness.HIGH,
                MuscleGroup.BICEPS, Effectiveness.MEDIUM,
                MuscleGroup.REAR_DELT, Effectiveness.MEDIUM);

        createExercise("Dumbbell Row", Equipment.DUMBBELL,
                MuscleGroup.BACK, Effectiveness.FULL,
                MuscleGroup.LATS, Effectiveness.HIGH,
                MuscleGroup.BICEPS, Effectiveness.MEDIUM,
                MuscleGroup.REAR_DELT, Effectiveness.MEDIUM);

        createExercise("Chin-Up", Equipment.BODYWEIGHT,
                MuscleGroup.BICEPS, Effectiveness.FULL,
                MuscleGroup.LATS, Effectiveness.HIGH,
                MuscleGroup.BACK, Effectiveness.MEDIUM);

        // --- Shoulders ---

        createExercise("Dumbbell Shoulder Press", Equipment.DUMBBELL,
                MuscleGroup.FRONT_DELT, Effectiveness.FULL,
                MuscleGroup.SIDE_DELT, Effectiveness.MEDIUM,
                MuscleGroup.TRICEPS, Effectiveness.HIGH);

        createExercise("Reverse Fly", Equipment.DUMBBELL,
                MuscleGroup.REAR_DELT, Effectiveness.FULL,
                MuscleGroup.TRAPS, Effectiveness.LOW);

        createExercise("Upright Row", Equipment.BARBELL,
                MuscleGroup.SIDE_DELT, Effectiveness.HIGH,
                MuscleGroup.TRAPS, Effectiveness.HIGH,
                MuscleGroup.FRONT_DELT, Effectiveness.MEDIUM);

        createExercise("Arnold Press", Equipment.DUMBBELL,
                MuscleGroup.FRONT_DELT, Effectiveness.FULL,
                MuscleGroup.SIDE_DELT, Effectiveness.HIGH,
                MuscleGroup.TRICEPS, Effectiveness.MEDIUM);

        // --- Legs ---

        createExercise("Romanian Deadlift", Equipment.BARBELL,
                MuscleGroup.HAMSTRINGS, Effectiveness.FULL,
                MuscleGroup.GLUTES, Effectiveness.HIGH,
                MuscleGroup.BACK, Effectiveness.MEDIUM);

        createExercise("Leg Press", Equipment.MACHINE,
                MuscleGroup.QUADS, Effectiveness.FULL,
                MuscleGroup.GLUTES, Effectiveness.HIGH);

        createExercise("Bulgarian Split Squat", Equipment.DUMBBELL,
                MuscleGroup.QUADS, Effectiveness.HIGH,
                MuscleGroup.GLUTES, Effectiveness.FULL,
                MuscleGroup.HAMSTRINGS, Effectiveness.MEDIUM);

        createExercise("Hip Thrust", Equipment.BARBELL,
                MuscleGroup.GLUTES, Effectiveness.FULL,
                MuscleGroup.HAMSTRINGS, Effectiveness.MEDIUM);

        createExercise("Hack Squat", Equipment.MACHINE,
                MuscleGroup.QUADS, Effectiveness.FULL,
                MuscleGroup.GLUTES, Effectiveness.MEDIUM);

        createExercise("Walking Lunge", Equipment.DUMBBELL,
                MuscleGroup.QUADS, Effectiveness.HIGH,
                MuscleGroup.GLUTES, Effectiveness.HIGH,
                MuscleGroup.HAMSTRINGS, Effectiveness.MEDIUM);

        createExercise("Front Squat", Equipment.BARBELL,
                MuscleGroup.QUADS, Effectiveness.FULL,
                MuscleGroup.GLUTES, Effectiveness.MEDIUM,
                MuscleGroup.ABS, Effectiveness.MEDIUM);

        createExercise("Seated Calf Raise", Equipment.MACHINE,
                MuscleGroup.CALVES, Effectiveness.FULL);

        createExercise("Good Morning", Equipment.BARBELL,
                MuscleGroup.HAMSTRINGS, Effectiveness.HIGH,
                MuscleGroup.GLUTES, Effectiveness.HIGH,
                MuscleGroup.BACK, Effectiveness.MEDIUM);

        // --- Arms ---

        createExercise("Hammer Curl", Equipment.DUMBBELL,
                MuscleGroup.BICEPS, Effectiveness.HIGH,
                MuscleGroup.FOREARMS, Effectiveness.HIGH);

        createExercise("Preacher Curl", Equipment.EZ_BAR,
                MuscleGroup.BICEPS, Effectiveness.FULL);

        createExercise("Incline Dumbbell Curl", Equipment.DUMBBELL,
                MuscleGroup.BICEPS, Effectiveness.FULL,
                MuscleGroup.FOREARMS, Effectiveness.LOW);

        createExercise("Skull Crusher", Equipment.EZ_BAR,
                MuscleGroup.TRICEPS, Effectiveness.FULL);

        createExercise("Overhead Tricep Extension", Equipment.DUMBBELL,
                MuscleGroup.TRICEPS, Effectiveness.FULL);

        createExercise("Wrist Curl", Equipment.BARBELL,
                MuscleGroup.FOREARMS, Effectiveness.FULL);

        // --- Core ---

        createExercise("Plank", Equipment.BODYWEIGHT,
                MuscleGroup.ABS, Effectiveness.FULL);

        createExercise("Cable Crunch", Equipment.CABLE,
                MuscleGroup.ABS, Effectiveness.FULL);

        createExercise("Hanging Leg Raise", Equipment.BODYWEIGHT,
                MuscleGroup.ABS, Effectiveness.FULL);

        // --- Traps ---

        createExercise("Barbell Shrug", Equipment.BARBELL,
                MuscleGroup.TRAPS, Effectiveness.FULL);

        createExercise("Dumbbell Shrug", Equipment.DUMBBELL,
                MuscleGroup.TRAPS, Effectiveness.FULL);
    }

    private void createExercise(String name, Equipment equipment, Object... muscleGroupData) {
        Exercise exercise = new Exercise(name, equipment);
        for (int i = 0; i < muscleGroupData.length; i += 2) {
            MuscleGroup group = (MuscleGroup) muscleGroupData[i];
            Effectiveness effectiveness = (Effectiveness) muscleGroupData[i + 1];
            exercise.addMuscleGroup(group, effectiveness);
        }
        exerciseRepository.save(exercise);
    }
}
