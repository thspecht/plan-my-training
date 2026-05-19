package com.planmytraining.controller;

import com.planmytraining.dto.MuscleGroupVolumeDto;
import com.planmytraining.service.VolumeService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/volume")
public class VolumeController {

    private final VolumeService volumeService;

    public VolumeController(VolumeService volumeService) {
        this.volumeService = volumeService;
    }

    @GetMapping("/routine/{id}")
    @Operation(operationId = "getRoutineVolume")
    public List<MuscleGroupVolumeDto> calculateForRoutine(@PathVariable UUID id) {
        return volumeService.calculateForRoutine(id);
    }

    @GetMapping("/week")
    @Operation(operationId = "getWeeklyVolume")
    public List<MuscleGroupVolumeDto> calculateForWeek(@RequestParam List<UUID> routineIds) {
        return volumeService.calculateForWeek(routineIds);
    }
}
