package com.eduveda.usermanagement.exception;

/**
 * Exception thrown when attempting to register a user that already exists
 * Typically thrown when username or email is already taken
 * Results in HTTP 409 Conflict response
 */
public class UserAlreadyExistsException extends RuntimeException {

    public UserAlreadyExistsException(String message) {
        super(message);
    }

    public UserAlreadyExistsException(String message, Throwable cause) {
        super(message, cause);
    }
}
