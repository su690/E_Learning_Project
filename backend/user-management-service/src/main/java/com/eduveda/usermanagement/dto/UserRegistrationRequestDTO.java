package com.eduveda.usermanagement.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for user registration/signup
 * Used by the /api/v1/users endpoint
 * Matches frontend Auth.jsx signup form fields EXACTLY
 * Frontend sends: { name, role, email, password, username }
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserRegistrationRequestDTO {

    @NotBlank(message = "Username is required")
    private String username;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters long")
    @Pattern(regexp = "^(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*()_+\\[\\]{};':\"\\\\|,.<>/?]).{8,}$", message = "Password must include one uppercase letter, one number, and one special character")
    private String password;

    @NotBlank(message = "Email is required")
    @Email(message = "Please enter a valid email address")
    private String email;

    @NotBlank(message = "Name is required")
    private String name; // Full name from frontend (not split)

    @NotBlank(message = "Role is required")
    private String role; // "Student" or "Instructor" from frontend
}
