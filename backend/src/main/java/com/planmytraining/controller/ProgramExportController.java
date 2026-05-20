package com.planmytraining.controller;

import com.planmytraining.dto.ProgramExportDto;
import com.planmytraining.service.ProgramExportService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/programs")
public class ProgramExportController {

    private final ProgramExportService programExportService;

    public ProgramExportController(ProgramExportService programExportService) {
        this.programExportService = programExportService;
    }

    @GetMapping("/{id}/export")
    @Operation(operationId = "exportProgram")
    public ProgramExportDto export(@PathVariable UUID id) {
        return programExportService.export(id);
    }
}
