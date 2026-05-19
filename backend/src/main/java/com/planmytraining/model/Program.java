package com.planmytraining.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
public class Program {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private String name;

    @Column(columnDefinition = "integer default 3")
    private int trainingDaysPerWeek = 3;

    @ManyToMany
    @JoinTable(
            name = "program_routine",
            joinColumns = @JoinColumn(name = "program_id"),
            inverseJoinColumns = @JoinColumn(name = "routine_id")
    )
    private List<Routine> routines = new ArrayList<>();

    protected Program() {
    }

    public Program(String name) {
        this.name = name;
    }

    public Program(String name, int trainingDaysPerWeek) {
        this.name = name;
        this.trainingDaysPerWeek = trainingDaysPerWeek;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getTrainingDaysPerWeek() {
        return trainingDaysPerWeek;
    }

    public void setTrainingDaysPerWeek(int trainingDaysPerWeek) {
        this.trainingDaysPerWeek = trainingDaysPerWeek;
    }

    public List<Routine> getRoutines() {
        return routines;
    }

    public void addRoutine(Routine routine) {
        routines.add(routine);
    }

    public void removeRoutine(Routine routine) {
        routines.removeIf(r -> r.getId().equals(routine.getId()));
    }
}
