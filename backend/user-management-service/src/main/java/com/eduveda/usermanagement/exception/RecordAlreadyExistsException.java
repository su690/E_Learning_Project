package com.eduveda.usermanagement.exception;

/**
 * Exception thrown when attempting to create a record that already exists
 * Results in HTTP 409 Conflict response
 */
public class RecordAlreadyExistsException extends RuntimeException {

    public RecordAlreadyExistsException(String message) {
        super(message);
    }

    public RecordAlreadyExistsException(String message, Throwable cause) {
        super(message, cause);
    }
}
