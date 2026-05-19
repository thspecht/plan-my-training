package com.planmytraining.service;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.CONFLICT)
public class DuplicateExerciseException extends RuntimeException {

    public DuplicateExerciseException(String exerciseName, String routineName) {
        super("Exercise '" + exerciseName + "' is already part of routine '" + routineName + "'");
    }
}
