package com.employeeleave.exception;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler
{

    //=========================================
    // Resource Not Found
    //=========================================

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Object> handleNotFound(ResourceNotFoundException ex)
    {

        return buildResponse(
                HttpStatus.NOT_FOUND,
                "Not Found",
                ex.getMessage());

    }

    //=========================================
    // Duplicate Resource
    //=========================================

    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<Object> handleDuplicate(DuplicateResourceException ex)
    {

        return buildResponse(
                HttpStatus.CONFLICT,
                "Conflict",
                ex.getMessage());

    }

    //=========================================
    // Invalid Operation
    //=========================================

    @ExceptionHandler(InvalidOperationException.class)
    public ResponseEntity<Object> handleInvalidOperation(InvalidOperationException ex)
    {

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Bad Request",
                ex.getMessage());

    }

    //=========================================
    // Database Constraint Error
    //=========================================

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Object> handleDataIntegrity(DataIntegrityViolationException ex)
    {

        return buildResponse(
                HttpStatus.CONFLICT,
                "Conflict",
                "This record is being used by another record and cannot be deleted or duplicated");

    }

    //=========================================
    // Validation Error
    //=========================================

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Object> handleValidation(MethodArgumentNotValidException ex)
    {

        Map<String, String> errors = new HashMap<>();

        ex.getBindingResult().getFieldErrors().forEach(error ->
                errors.put(error.getField(), error.getDefaultMessage()));

        return new ResponseEntity<>(errors, HttpStatus.BAD_REQUEST);

    }

    //=========================================
    // Other Exceptions
    //=========================================

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Object> handleException(Exception ex)
    {

        return buildResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Internal Server Error",
                ex.getMessage());

    }

    private ResponseEntity<Object> buildResponse(
            HttpStatus status,
            String error,
            String message)
    {

        Map<String, Object> response = new HashMap<>();

        response.put("timestamp", LocalDateTime.now());
        response.put("status", status.value());
        response.put("error", error);
        response.put("message", message);

        return new ResponseEntity<>(response, status);

    }

}
