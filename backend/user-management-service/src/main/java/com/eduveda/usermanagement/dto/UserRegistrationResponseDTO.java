package com.eduveda.usermanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO for user registration
 * Returns user details after successful registration
 * Excludes sensitive information like password
 * Matches frontend expectations
 */
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserRegistrationResponseDTO {
    private Long id;
    private String username;
    private String email;
    private String name; // Full name
    private String role; // "Student" or "Instructor"
    private String userMessage; // Welcome message
}
