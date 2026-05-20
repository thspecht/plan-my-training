package com.planmytraining.controller;

import com.planmytraining.dto.CreateMesocycleDto;
import com.planmytraining.dto.MesocycleDto;
import com.planmytraining.service.MesocycleService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/mesocycles")
public class MesocycleController {

    private final MesocycleService mesocycleService;

    public MesocycleController(MesocycleService mesocycleService) {
        this.mesocycleService = mesocycleService;
    }

    @PostMapping("/generate")
    @Operation(operationId = "generateMesocycle")
    public MesocycleDto generate(@Valid @RequestBody CreateMesocycleDto request) {
        return mesocycleService.generate(request);
    }
}
