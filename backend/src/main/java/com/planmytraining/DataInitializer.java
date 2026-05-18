package com.planmytraining;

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
                MuscleGroup.CHEST, 100,
                MuscleGroup.FRONT_DELT, 60,
                MuscleGroup.TRICEPS, 40);

        createExercise("Incline Bench Press",
                MuscleGroup.CHEST, 80,
                MuscleGroup.FRONT_DELT, 70,
                MuscleGroup.TRICEPS, 40);

        createExercise("Overhead Press",
                MuscleGroup.FRONT_DELT, 100,
                MuscleGroup.SIDE_DELT, 50,
                MuscleGroup.TRICEPS, 60);

        createExercise("Squat",
                MuscleGroup.QUADS, 100,
                MuscleGroup.GLUTES, 80,
                MuscleGroup.HAMSTRINGS, 40,
                MuscleGroup.ABS, 30);

        createExercise("Deadlift",
                MuscleGroup.HAMSTRINGS, 80,
                MuscleGroup.GLUTES, 100,
                MuscleGroup.BACK, 70,
                MuscleGroup.TRAPS, 50,
                MuscleGroup.FOREARMS, 40);

        createExercise("Barbell Row",
                MuscleGroup.LATS, 80,
                MuscleGroup.BACK, 100,
                MuscleGroup.BICEPS, 60,
                MuscleGroup.REAR_DELT, 50);

        createExercise("Pull-Up",
                MuscleGroup.LATS, 100,
                MuscleGroup.BICEPS, 70,
                MuscleGroup.BACK, 60,
                MuscleGroup.FOREARMS, 40);

        createExercise("Lateral Raise",
                MuscleGroup.SIDE_DELT, 100);

        createExercise("Bicep Curl",
                MuscleGroup.BICEPS, 100,
                MuscleGroup.FOREARMS, 30);

        createExercise("Tricep Pushdown",
                MuscleGroup.TRICEPS, 100);

        createExercise("Leg Curl",
                MuscleGroup.HAMSTRINGS, 100);

        createExercise("Leg Extension",
                MuscleGroup.QUADS, 100);

        createExercise("Calf Raise",
                MuscleGroup.CALVES, 100);

        createExercise("Face Pull",
                MuscleGroup.REAR_DELT, 100,
                MuscleGroup.TRAPS, 40,
                MuscleGroup.SIDE_DELT, 30);
    }

    private void createExercise(String name, Object... muscleGroupData) {
        Exercise exercise = new Exercise(name);
        for (int i = 0; i < muscleGroupData.length; i += 2) {
            MuscleGroup group = (MuscleGroup) muscleGroupData[i];
            int effectiveness = (int) muscleGroupData[i + 1];
            exercise.addMuscleGroup(group, effectiveness);
        }
        exerciseRepository.save(exercise);
    }
}
