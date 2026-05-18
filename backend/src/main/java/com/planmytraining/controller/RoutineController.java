package com.planmytraining.controller;

import com.planmytraining.dto.AddExerciseToRoutineDto;
import com.planmytraining.dto.CreateRoutineDto;
import com.planmytraining.dto.RoutineDto;
import com.planmytraining.service.RoutineService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/routines")
public class RoutineController {

    private final RoutineService routineService;

    public RoutineController(RoutineService routineService) {
        this.routineService = routineService;
    }

    @GetMapping
    public List<RoutineDto> findAll() {
        return routineService.findAll();
    }

    @GetMapping("/{id}")
    public RoutineDto findById(@PathVariable UUID id) {
        return routineService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoutineDto create(@Valid @RequestBody CreateRoutineDto dto) {
        return routineService.create(dto);
    }

    @PostMapping("/{id}/exercises")
    @ResponseStatus(HttpStatus.CREATED)
    public RoutineDto addExercise(@PathVariable UUID id, @Valid @RequestBody AddExerciseToRoutineDto dto) {
        return routineService.addExercise(id, dto);
    }

    @DeleteMapping("/{id}/exercises/{exerciseId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeExercise(@PathVariable UUID id, @PathVariable UUID exerciseId) {
        routineService.removeExercise(id, exerciseId);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        routineService.delete(id);
    }
}
