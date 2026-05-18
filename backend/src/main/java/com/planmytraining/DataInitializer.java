package com.planmytraining;

import com.planmytraining.model.Effectiveness;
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

        createExercise("Bench Press",
                MuscleGroup.CHEST, Effectiveness.FULL,
                MuscleGroup.FRONT_DELT, Effectiveness.HIGH,
                MuscleGroup.TRICEPS, Effectiveness.MEDIUM);

        createExercise("Incline Bench Press",
                MuscleGroup.CHEST, Effectiveness.HIGH,
                MuscleGroup.FRONT_DELT, Effectiveness.HIGH,
                MuscleGroup.TRICEPS, Effectiveness.MEDIUM);

        createExercise("Overhead Press",
                MuscleGroup.FRONT_DELT, Effectiveness.FULL,
                MuscleGroup.SIDE_DELT, Effectiveness.MEDIUM,
                MuscleGroup.TRICEPS, Effectiveness.HIGH);

        createExercise("Squat",
                MuscleGroup.QUADS, Effectiveness.FULL,
                MuscleGroup.GLUTES, Effectiveness.HIGH,
                MuscleGroup.HAMSTRINGS, Effectiveness.MEDIUM,
                MuscleGroup.ABS, Effectiveness.LOW);

        createExercise("Deadlift",
                MuscleGroup.HAMSTRINGS, Effectiveness.HIGH,
                MuscleGroup.GLUTES, Effectiveness.FULL,
                MuscleGroup.BACK, Effectiveness.HIGH,
                MuscleGroup.TRAPS, Effectiveness.MEDIUM,
                MuscleGroup.FOREARMS, Effectiveness.LOW);

        createExercise("Barbell Row",
                MuscleGroup.LATS, Effectiveness.HIGH,
                MuscleGroup.BACK, Effectiveness.FULL,
                MuscleGroup.BICEPS, Effectiveness.HIGH,
                MuscleGroup.REAR_DELT, Effectiveness.MEDIUM);

        createExercise("Pull-Up",
                MuscleGroup.LATS, Effectiveness.FULL,
                MuscleGroup.BICEPS, Effectiveness.HIGH,
                MuscleGroup.BACK, Effectiveness.HIGH,
                MuscleGroup.FOREARMS, Effectiveness.LOW);

        createExercise("Lateral Raise",
                MuscleGroup.SIDE_DELT, Effectiveness.FULL);

        createExercise("Bicep Curl",
                MuscleGroup.BICEPS, Effectiveness.FULL,
                MuscleGroup.FOREARMS, Effectiveness.LOW);

        createExercise("Tricep Pushdown",
                MuscleGroup.TRICEPS, Effectiveness.FULL);

        createExercise("Leg Curl",
                MuscleGroup.HAMSTRINGS, Effectiveness.FULL);

        createExercise("Leg Extension",
                MuscleGroup.QUADS, Effectiveness.FULL);

        createExercise("Calf Raise",
                MuscleGroup.CALVES, Effectiveness.FULL);

        createExercise("Face Pull",
                MuscleGroup.REAR_DELT, Effectiveness.FULL,
                MuscleGroup.TRAPS, Effectiveness.MEDIUM,
                MuscleGroup.SIDE_DELT, Effectiveness.LOW);
    }

    private void createExercise(String name, Object... muscleGroupData) {
        Exercise exercise = new Exercise(name);
        for (int i = 0; i < muscleGroupData.length; i += 2) {
            MuscleGroup group = (MuscleGroup) muscleGroupData[i];
            Effectiveness effectiveness = (Effectiveness) muscleGroupData[i + 1];
            exercise.addMuscleGroup(group, effectiveness);
        }
        exerciseRepository.save(exercise);
    }
}
