package com.planmytraining.controller;

import com.planmytraining.dto.ProgramDto;
import com.planmytraining.dto.ProgramTemplateDto;
import com.planmytraining.service.ProgramTemplateService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/templates")
public class ProgramTemplateController {

    private final ProgramTemplateService programTemplateService;

    public ProgramTemplateController(ProgramTemplateService programTemplateService) {
        this.programTemplateService = programTemplateService;
    }

    @GetMapping
    @Operation(operationId = "getTemplates")
    public List<ProgramTemplateDto> findAll() {
        return programTemplateService.getAll();
    }

    @PostMapping("/{templateId}/import")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(operationId = "importTemplate")
    public ProgramDto importTemplate(@PathVariable String templateId) {
        return programTemplateService.importTemplate(templateId);
    }
}
