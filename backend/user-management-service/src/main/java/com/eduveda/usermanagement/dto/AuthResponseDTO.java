package com.eduveda.usermanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

/**
 * Response DTO for successful authentication
 * Contains JWT token and user details
 * Matches frontend Auth.jsx expectations
 */
@Data
@Builder
@AllArgsConstructor
public class AuthResponseDTO {
    private String jwt;
    private String userId;
    private String name; // Full name
    private String role; // "Student" or "Instructor" (without ROLE_ prefix)
    private String email;
}
