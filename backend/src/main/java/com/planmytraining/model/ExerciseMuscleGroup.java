package com.planmytraining.model;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;

import java.util.UUID;

@Entity
public class ExerciseMuscleGroup {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "exercise_id", nullable = false)
    private Exercise exercise;

    @Enumerated(EnumType.STRING)
    private MuscleGroup muscleGroup;

    private int effectivenessPercent;

    protected ExerciseMuscleGroup() {
    }

    public ExerciseMuscleGroup(Exercise exercise, MuscleGroup muscleGroup, int effectivenessPercent) {
        this.exercise = exercise;
        this.muscleGroup = muscleGroup;
        this.effectivenessPercent = effectivenessPercent;
    }

    public UUID getId() {
        return id;
    }

    public Exercise getExercise() {
        return exercise;
    }

    public MuscleGroup getMuscleGroup() {
        return muscleGroup;
    }

    public int getEffectivenessPercent() {
        return effectivenessPercent;
    }

    public void setEffectivenessPercent(int effectivenessPercent) {
        this.effectivenessPercent = effectivenessPercent;
    }
}
