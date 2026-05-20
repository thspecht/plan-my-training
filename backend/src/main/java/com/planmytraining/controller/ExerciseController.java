package com.planmytraining.controller;

import com.planmytraining.dto.CreateExerciseDto;
import com.planmytraining.dto.ExerciseAlternativeDto;
import com.planmytraining.dto.ExerciseDto;
import com.planmytraining.service.ExerciseService;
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
@RequestMapping("/api/exercises")
public class ExerciseController {

    private final ExerciseService exerciseService;

    public ExerciseController(ExerciseService exerciseService) {
        this.exerciseService = exerciseService;
    }

    @GetMapping
    @Operation(operationId = "getExercises")
    public List<ExerciseDto> findAll() {
        return exerciseService.findAll();
    }

    @GetMapping("/{id}")
    @Operation(operationId = "getExerciseById")
    public ExerciseDto findById(@PathVariable UUID id) {
        return exerciseService.findById(id);
    }

    @GetMapping("/{id}/alternatives")
    @Operation(operationId = "getExerciseAlternatives")
    public List<ExerciseAlternativeDto> findAlternatives(@PathVariable UUID id) {
        return exerciseService.findAlternatives(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(operationId = "createExercise")
    public ExerciseDto create(@Valid @RequestBody CreateExerciseDto dto) {
        return exerciseService.create(dto);
    }

    @PutMapping("/{id}")
    @Operation(operationId = "updateExercise")
    public ExerciseDto update(@PathVariable UUID id, @Valid @RequestBody CreateExerciseDto dto) {
        return exerciseService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(operationId = "deleteExercise")
    public void delete(@PathVariable UUID id) {
        exerciseService.delete(id);
    }
}
