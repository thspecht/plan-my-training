package com.planmytraining.controller;

import com.planmytraining.dto.CreateProgramDto;
import com.planmytraining.dto.MuscleGroupVolumeDto;
import com.planmytraining.dto.ProgramDto;
import com.planmytraining.service.ProgramService;
import com.planmytraining.service.VolumeService;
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
@RequestMapping("/api/programs")
public class ProgramController {

    private final ProgramService programService;
    private final VolumeService volumeService;

    public ProgramController(ProgramService programService, VolumeService volumeService) {
        this.programService = programService;
        this.volumeService = volumeService;
    }

    @GetMapping
    @Operation(operationId = "getPrograms")
    public List<ProgramDto> findAll() {
        return programService.findAll();
    }

    @GetMapping("/{id}")
    @Operation(operationId = "getProgramById")
    public ProgramDto findById(@PathVariable UUID id) {
        return programService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(operationId = "createProgram")
    public ProgramDto create(@Valid @RequestBody CreateProgramDto dto) {
        return programService.create(dto);
    }

    @PutMapping("/{id}")
    @Operation(operationId = "updateProgram")
    public ProgramDto update(@PathVariable UUID id, @Valid @RequestBody CreateProgramDto dto) {
        return programService.update(id, dto);
    }

    @PostMapping("/{id}/routines/{routineId}")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(operationId = "addRoutineToProgram")
    public ProgramDto addRoutine(@PathVariable UUID id, @PathVariable UUID routineId) {
        return programService.addRoutine(id, routineId);
    }

    @DeleteMapping("/{id}/routines/{routineId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(operationId = "removeRoutineFromProgram")
    public void removeRoutine(@PathVariable UUID id, @PathVariable UUID routineId) {
        programService.removeRoutine(id, routineId);
    }

    @GetMapping("/{id}/volume")
    @Operation(operationId = "getProgramVolume")
    public List<MuscleGroupVolumeDto> getVolume(@PathVariable UUID id) {
        ProgramDto program = programService.findById(id);
        List<UUID> routineIds = program.routines().stream()
                .map(r -> r.id())
                .toList();
        double multiplier = routineIds.isEmpty() ? 1.0
                : (double) program.trainingDaysPerWeek() / routineIds.size();
        return volumeService.calculateForWeek(routineIds, multiplier);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(operationId = "deleteProgram")
    public void delete(@PathVariable UUID id) {
        programService.delete(id);
    }
}
