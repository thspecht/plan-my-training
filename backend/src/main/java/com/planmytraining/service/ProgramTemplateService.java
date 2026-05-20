package com.planmytraining.service;

import com.planmytraining.dto.ProgramTemplateDto;
import com.planmytraining.dto.ProgramTemplateDto.ExerciseTemplateDto;
import com.planmytraining.dto.ProgramTemplateDto.RoutineTemplateDto;
import com.planmytraining.dto.ProgramDto;
import com.planmytraining.model.Exercise;
import com.planmytraining.model.Program;
import com.planmytraining.model.Routine;
import com.planmytraining.model.RoutineExercise;
import com.planmytraining.repository.ExerciseRepository;
import com.planmytraining.repository.ProgramRepository;
import com.planmytraining.repository.RoutineRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ProgramTemplateService {

    private static final List<ProgramTemplateDto> TEMPLATES = List.of(
            new ProgramTemplateDto("ppl", "Push Pull Legs", "Classic 6-day split targeting push muscles, pull muscles, and legs separately.", 6, List.of(
                    new RoutineTemplateDto("Push", List.of(
                            new ExerciseTemplateDto("Bench Press", 4, 8),
                            new ExerciseTemplateDto("Overhead Press", 3, 10),
                            new ExerciseTemplateDto("Incline Bench Press", 3, 10),
                            new ExerciseTemplateDto("Lateral Raise", 3, 15),
                            new ExerciseTemplateDto("Tricep Pushdown", 3, 12),
                            new ExerciseTemplateDto("Overhead Tricep Extension", 3, 12))),
                    new RoutineTemplateDto("Pull", List.of(
                            new ExerciseTemplateDto("Barbell Row", 4, 8),
                            new ExerciseTemplateDto("Pull-Up", 3, 8),
                            new ExerciseTemplateDto("Seated Cable Row", 3, 10),
                            new ExerciseTemplateDto("Face Pull", 3, 15),
                            new ExerciseTemplateDto("Bicep Curl", 3, 12),
                            new ExerciseTemplateDto("Hammer Curl", 3, 12))),
                    new RoutineTemplateDto("Legs", List.of(
                            new ExerciseTemplateDto("Squat", 4, 6),
                            new ExerciseTemplateDto("Romanian Deadlift", 3, 10),
                            new ExerciseTemplateDto("Leg Press", 3, 12),
                            new ExerciseTemplateDto("Leg Curl", 3, 12),
                            new ExerciseTemplateDto("Leg Extension", 3, 12),
                            new ExerciseTemplateDto("Calf Raise", 4, 15))))),

            new ProgramTemplateDto("upper-lower", "Upper Lower", "4-day split alternating upper and lower body workouts.", 4, List.of(
                    new RoutineTemplateDto("Upper A", List.of(
                            new ExerciseTemplateDto("Bench Press", 4, 8),
                            new ExerciseTemplateDto("Barbell Row", 4, 8),
                            new ExerciseTemplateDto("Overhead Press", 3, 10),
                            new ExerciseTemplateDto("Lat Pulldown", 3, 10),
                            new ExerciseTemplateDto("Bicep Curl", 2, 12),
                            new ExerciseTemplateDto("Tricep Pushdown", 2, 12))),
                    new RoutineTemplateDto("Lower A", List.of(
                            new ExerciseTemplateDto("Squat", 4, 6),
                            new ExerciseTemplateDto("Romanian Deadlift", 3, 10),
                            new ExerciseTemplateDto("Leg Press", 3, 12),
                            new ExerciseTemplateDto("Leg Curl", 3, 12),
                            new ExerciseTemplateDto("Calf Raise", 4, 15))),
                    new RoutineTemplateDto("Upper B", List.of(
                            new ExerciseTemplateDto("Incline Bench Press", 4, 10),
                            new ExerciseTemplateDto("Dumbbell Row", 4, 10),
                            new ExerciseTemplateDto("Dumbbell Shoulder Press", 3, 12),
                            new ExerciseTemplateDto("Face Pull", 3, 15),
                            new ExerciseTemplateDto("Hammer Curl", 2, 12),
                            new ExerciseTemplateDto("Skull Crusher", 2, 12))),
                    new RoutineTemplateDto("Lower B", List.of(
                            new ExerciseTemplateDto("Deadlift", 3, 5),
                            new ExerciseTemplateDto("Bulgarian Split Squat", 3, 10),
                            new ExerciseTemplateDto("Leg Extension", 3, 12),
                            new ExerciseTemplateDto("Leg Curl", 3, 12),
                            new ExerciseTemplateDto("Hip Thrust", 3, 12),
                            new ExerciseTemplateDto("Calf Raise", 4, 15))))),

            new ProgramTemplateDto("full-body", "Full Body 3x", "3-day full body program ideal for beginners or those short on time.", 3, List.of(
                    new RoutineTemplateDto("Day A", List.of(
                            new ExerciseTemplateDto("Squat", 3, 8),
                            new ExerciseTemplateDto("Bench Press", 3, 8),
                            new ExerciseTemplateDto("Barbell Row", 3, 8),
                            new ExerciseTemplateDto("Overhead Press", 2, 10),
                            new ExerciseTemplateDto("Bicep Curl", 2, 12))),
                    new RoutineTemplateDto("Day B", List.of(
                            new ExerciseTemplateDto("Deadlift", 3, 5),
                            new ExerciseTemplateDto("Incline Bench Press", 3, 10),
                            new ExerciseTemplateDto("Lat Pulldown", 3, 10),
                            new ExerciseTemplateDto("Lateral Raise", 3, 15),
                            new ExerciseTemplateDto("Tricep Pushdown", 2, 12))),
                    new RoutineTemplateDto("Day C", List.of(
                            new ExerciseTemplateDto("Front Squat", 3, 8),
                            new ExerciseTemplateDto("Dumbbell Row", 3, 10),
                            new ExerciseTemplateDto("Dip", 3, 10),
                            new ExerciseTemplateDto("Face Pull", 3, 15),
                            new ExerciseTemplateDto("Leg Curl", 3, 12))))),

            new ProgramTemplateDto("bro-split", "Bro Split", "Classic 5-day bodybuilding split with one muscle group per day.", 5, List.of(
                    new RoutineTemplateDto("Chest", List.of(
                            new ExerciseTemplateDto("Bench Press", 4, 8),
                            new ExerciseTemplateDto("Incline Bench Press", 3, 10),
                            new ExerciseTemplateDto("Dumbbell Fly", 3, 12),
                            new ExerciseTemplateDto("Cable Crossover", 3, 15))),
                    new RoutineTemplateDto("Back", List.of(
                            new ExerciseTemplateDto("Deadlift", 3, 5),
                            new ExerciseTemplateDto("Barbell Row", 4, 8),
                            new ExerciseTemplateDto("Lat Pulldown", 3, 10),
                            new ExerciseTemplateDto("Seated Cable Row", 3, 12))),
                    new RoutineTemplateDto("Shoulders", List.of(
                            new ExerciseTemplateDto("Overhead Press", 4, 8),
                            new ExerciseTemplateDto("Lateral Raise", 4, 15),
                            new ExerciseTemplateDto("Face Pull", 3, 15),
                            new ExerciseTemplateDto("Reverse Fly", 3, 12))),
                    new RoutineTemplateDto("Legs", List.of(
                            new ExerciseTemplateDto("Squat", 4, 6),
                            new ExerciseTemplateDto("Leg Press", 3, 12),
                            new ExerciseTemplateDto("Romanian Deadlift", 3, 10),
                            new ExerciseTemplateDto("Leg Extension", 3, 12),
                            new ExerciseTemplateDto("Leg Curl", 3, 12),
                            new ExerciseTemplateDto("Calf Raise", 4, 15))),
                    new RoutineTemplateDto("Arms", List.of(
                            new ExerciseTemplateDto("Bicep Curl", 3, 10),
                            new ExerciseTemplateDto("Hammer Curl", 3, 12),
                            new ExerciseTemplateDto("Preacher Curl", 3, 12),
                            new ExerciseTemplateDto("Tricep Pushdown", 3, 12),
                            new ExerciseTemplateDto("Skull Crusher", 3, 10),
                            new ExerciseTemplateDto("Overhead Tricep Extension", 3, 12)))))
    );

    private final ExerciseRepository exerciseRepository;
    private final RoutineRepository routineRepository;
    private final ProgramRepository programRepository;
    private final ProgramService programService;

    public ProgramTemplateService(ExerciseRepository exerciseRepository,
                                  RoutineRepository routineRepository,
                                  ProgramRepository programRepository,
                                  ProgramService programService) {
        this.exerciseRepository = exerciseRepository;
        this.routineRepository = routineRepository;
        this.programRepository = programRepository;
        this.programService = programService;
    }

    public List<ProgramTemplateDto> getAll() {
        return TEMPLATES;
    }

    public Optional<ProgramTemplateDto> findById(String id) {
        return TEMPLATES.stream().filter(t -> t.id().equals(id)).findFirst();
    }

    @Transactional
    public ProgramDto importTemplate(String templateId) {
        ProgramTemplateDto template = findById(templateId)
                .orElseThrow(() -> new IllegalArgumentException("Template not found: " + templateId));

        Map<String, Exercise> exercisesByName = exerciseRepository.findAll().stream()
                .collect(Collectors.toMap(Exercise::getName, Function.identity(), (a, b) -> a));

        Program program = new Program(template.name(), template.trainingDaysPerWeek());
        program = programRepository.save(program);

        for (RoutineTemplateDto routineTemplate : template.routines()) {
            Routine routine = new Routine(routineTemplate.name());
            routine = routineRepository.save(routine);

            int sortOrder = 0;
            for (ExerciseTemplateDto exerciseTemplate : routineTemplate.exercises()) {
                Exercise exercise = exercisesByName.get(exerciseTemplate.exerciseName());
                if (exercise != null) {
                    RoutineExercise re = new RoutineExercise(routine, exercise, exerciseTemplate.sets(), exerciseTemplate.reps());
                    re.setSortOrder(sortOrder++);
                    routine.getExercises().add(re);
                }
            }
            routineRepository.save(routine);
            program.addRoutine(routine);
        }

        program = programRepository.save(program);
        return programService.findById(program.getId());
    }
}
