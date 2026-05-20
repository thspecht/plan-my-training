package com.planmytraining.controller;

import com.planmytraining.dto.AddExerciseToRoutineDto;
import com.planmytraining.dto.CreateRoutineDto;
import com.planmytraining.dto.ReorderRoutineExercisesDto;
import com.planmytraining.dto.RoutineDto;
import com.planmytraining.service.RoutineService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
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
    @Operation(operationId = "getRoutines")
    public List<RoutineDto> findAll() {
        return routineService.findAll();
    }

    @GetMapping("/{id}")
    @Operation(operationId = "getRoutineById")
    public RoutineDto findById(@PathVariable UUID id) {
        return routineService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(operationId = "createRoutine")
    public RoutineDto create(@Valid @RequestBody CreateRoutineDto dto) {
        return routineService.create(dto);
    }

    @PutMapping("/{id}")
    @Operation(operationId = "updateRoutine")
    public RoutineDto update(@PathVariable UUID id, @Valid @RequestBody CreateRoutineDto dto) {
        return routineService.update(id, dto);
    }

    @PostMapping("/{id}/exercises")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(operationId = "addExerciseToRoutine")
    public RoutineDto addExercise(@PathVariable UUID id, @Valid @RequestBody AddExerciseToRoutineDto dto) {
        return routineService.addExercise(id, dto);
    }

    @DeleteMapping("/{id}/exercises/{exerciseId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(operationId = "removeExerciseFromRoutine")
    public void removeExercise(@PathVariable UUID id, @PathVariable UUID exerciseId) {
        routineService.removeExercise(id, exerciseId);
    }

    @PutMapping("/{id}/exercises/reorder")
    @Operation(operationId = "reorderRoutineExercises")
    public RoutineDto reorderExercises(@PathVariable UUID id, @Valid @RequestBody ReorderRoutineExercisesDto dto) {
        return routineService.reorderExercises(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(operationId = "deleteRoutine")
    public void delete(@PathVariable UUID id) {
        routineService.delete(id);
    }
}
