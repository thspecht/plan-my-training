package com.planmytraining.controller;

import com.planmytraining.dto.MuscleBalanceDto;
import com.planmytraining.service.MuscleBalanceService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/programs")
public class MuscleBalanceController {

    private final MuscleBalanceService muscleBalanceService;

    public MuscleBalanceController(MuscleBalanceService muscleBalanceService) {
        this.muscleBalanceService = muscleBalanceService;
    }

    @GetMapping("/{id}/balance")
    @Operation(operationId = "getProgramBalance")
    public MuscleBalanceDto getBalance(@PathVariable UUID id) {
        return muscleBalanceService.analyze(id);
    }
}
