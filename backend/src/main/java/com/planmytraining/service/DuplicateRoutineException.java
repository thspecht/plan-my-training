package com.planmytraining.service;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.CONFLICT)
public class DuplicateRoutineException extends RuntimeException {

    public DuplicateRoutineException(String routineName, String programName) {
        super("Routine '" + routineName + "' is already part of program '" + programName + "'");
    }
}
