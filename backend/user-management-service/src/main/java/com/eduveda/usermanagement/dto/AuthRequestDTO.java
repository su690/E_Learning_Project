package com.eduveda.usermanagement.dto;

import lombok.Data;

/**
 * Request DTO for user authentication/login
 * Used by the /api/v1/auth/login endpoint
 */
@Data
public class AuthRequestDTO {
    private String username;
    private String password;
}
