package com.eduveda.usermanagement.controller;

import com.eduveda.usermanagement.dto.UserRegistrationRequestDTO;
import com.eduveda.usermanagement.dto.UserRegistrationResponseDTO;
import com.eduveda.usermanagement.exception.UserAlreadyExistsException;
import com.eduveda.usermanagement.service.api.UserMgmtService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Unit tests for UserController
 * Tests AC 1.1, 1.2, 1.3 (Registration scenarios)
 */
@WebMvcTest(UserController.class)
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private UserMgmtService userMgmtService;

    /**
     * AC 1.1: Positive - Registration & Token Generation
     * Given: New user submits valid registration data
     * When: Service validates, hashes password, saves user
     * Then: Returns 201 Created with success message
     */
    @Test
    void testRegisterUser_Success() throws Exception {
        // Arrange
        UserRegistrationRequestDTO request = new UserRegistrationRequestDTO(
                "newstudent",
                "Test@123",
                "newstudent@eduveda.com",
                "New Student",
                "Student");

        UserRegistrationResponseDTO response = new UserRegistrationResponseDTO(
                1L,
                "newstudent",
                "newstudent@eduveda.com",
                "New Student",
                "Student",
                "Registration successful");

        when(userMgmtService.isNewUser("newstudent")).thenReturn(true);
        when(userMgmtService.registerNewUser(any())).thenReturn(response);

        // Act & Assert
        mockMvc.perform(post("/api/v1/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.username").value("newstudent"))
                .andExpect(jsonPath("$.email").value("newstudent@eduveda.com"))
                .andExpect(jsonPath("$.role").value("Student"));
    }

    /**
     * AC 1.2: Negative - Invalid Input
     * Given: Client submits registration data with missing required fields
     * When: Validation layer processes the request
     * Then: Returns 400 Bad Request with detailed error message
     */
    @Test
    void testRegisterUser_MissingRequiredFields() throws Exception {
        // Arrange - Request with missing email (validation should fail)
        UserRegistrationRequestDTO request = new UserRegistrationRequestDTO(
                "newstudent",
                "Test@123",
                null, // Missing email
                "New Student",
                "Student");

        // Act & Assert
        mockMvc.perform(post("/api/v1/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    /**
     * AC 1.2: Negative - Weak Password
     * Given: Client submits weak password (e.g., less than 8 characters)
     * When: Validation layer processes the request
     * Then: Returns 400 Bad Request with validation error
     */
    @Test
    void testRegisterUser_WeakPassword() throws Exception {
        // Arrange
        UserRegistrationRequestDTO request = new UserRegistrationRequestDTO(
                "newstudent",
                "weak", // Weak password
                "newstudent@eduveda.com",
                "New Student",
                "Student");

        // Act & Assert
        mockMvc.perform(post("/api/v1/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    /**
     * AC 1.3: Negative - Duplicate Email
     * Given: Client attempts to register with existing email
     * When: Service attempts to create user
     * Then: Returns 409 Conflict with appropriate error message
     */
    @Test
    void testRegisterUser_DuplicateEmail() throws Exception {
        // Arrange
        UserRegistrationRequestDTO request = new UserRegistrationRequestDTO(
                "instructor",
                "Test@123",
                "instructor@eduveda.com", // Existing email
                "John Doe",
                "Instructor");

        when(userMgmtService.isNewUser("instructor")).thenReturn(false);

        // Act & Assert
        mockMvc.perform(post("/api/v1/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").exists());
    }
}
