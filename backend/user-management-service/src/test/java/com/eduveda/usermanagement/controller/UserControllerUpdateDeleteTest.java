package com.eduveda.usermanagement.controller;

import com.eduveda.usermanagement.dto.UserUpdateDTO;
import com.eduveda.usermanagement.dto.UserRegistrationResponseDTO;
import com.eduveda.usermanagement.exception.ResourceNotFoundException;
import com.eduveda.usermanagement.exception.UserAlreadyExistsException;
import com.eduveda.usermanagement.service.api.UserMgmtService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Unit tests for UserController - UPDATE and DELETE operations
 * Tests AC 6 (Update User Profile) and AC 7 (Delete User)
 */
@WebMvcTest(UserController.class)
class UserControllerUpdateDeleteTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private UserMgmtService userMgmtService;

    /**
     * AC 6: Positive - Update User Profile
     * Given: Valid user ID and valid updated profile data
     * When: PUT request is sent to /api/v1/users/:id
     * Then: User profile is updated successfully, returns 200 OK
     */
    @Test
    void testUpdateUser_Success() throws Exception {
        // Arrange
        Long userId = 1L;
        UserUpdateDTO updateDTO = UserUpdateDTO.builder()
                .name("Updated Name")
                .email("updated@eduveda.com")
                .build();

        UserRegistrationResponseDTO response = UserRegistrationResponseDTO.builder()
                .id(userId)
                .username("student1")
                .email("updated@eduveda.com")
                .name("Updated Name")
                .role("Student")
                .build();

        when(userMgmtService.updateUser(eq(userId), any(UserUpdateDTO.class)))
                .thenReturn(response);

        // Act & Assert
        mockMvc.perform(put("/api/v1/users/{id}", userId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(userId))
                .andExpect(jsonPath("$.name").value("Updated Name"))
                .andExpect(jsonPath("$.email").value("updated@eduveda.com"));

        verify(userMgmtService, times(1)).updateUser(eq(userId), any(UserUpdateDTO.class));
    }

    /**
     * AC 6: Negative - Update User with Invalid ID
     * Given: Invalid or non-existent user ID
     * When: PUT request is sent to /api/v1/users/:id
     * Then: Returns 404 Not Found
     */
    @Test
    void testUpdateUser_UserNotFound() throws Exception {
        // Arrange
        Long userId = 999L;
        UserUpdateDTO updateDTO = UserUpdateDTO.builder()
                .name("Updated Name")
                .email("updated@eduveda.com")
                .build();

        when(userMgmtService.updateUser(eq(userId), any(UserUpdateDTO.class)))
                .thenThrow(new ResourceNotFoundException("User not found with id: " + userId));

        // Act & Assert
        mockMvc.perform(put("/api/v1/users/{id}", userId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateDTO)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("User not found with id: 999"));
    }

    /**
     * AC 6: Negative - Update User with Duplicate Email
     * Given: Email already exists for another user
     * When: PUT request is sent to /api/v1/users/:id
     * Then: Returns 409 Conflict
     */
    @Test
    void testUpdateUser_DuplicateEmail() throws Exception {
        // Arrange
        Long userId = 1L;
        UserUpdateDTO updateDTO = UserUpdateDTO.builder()
                .name("Updated Name")
                .email("existing@eduveda.com")
                .build();

        when(userMgmtService.updateUser(eq(userId), any(UserUpdateDTO.class)))
                .thenThrow(new UserAlreadyExistsException("Email already exists: existing@eduveda.com"));

        // Act & Assert
        mockMvc.perform(put("/api/v1/users/{id}", userId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateDTO)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Email already exists: existing@eduveda.com"));
    }

    /**
     * AC 6: Negative - Update User with Invalid Data
     * Given: Invalid data (e.g., empty name, invalid email format)
     * When: PUT request is sent to /api/v1/users/:id
     * Then: Returns 400 Bad Request
     */
    @Test
    void testUpdateUser_InvalidData() throws Exception {
        // Arrange
        Long userId = 1L;
        UserUpdateDTO updateDTO = UserUpdateDTO.builder()
                .name("") // Empty name
                .email("invalid-email") // Invalid email format
                .build();

        // Act & Assert
        mockMvc.perform(put("/api/v1/users/{id}", userId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateDTO)))
                .andExpect(status().isBadRequest());
    }

    /**
     * AC 7: Positive - Delete User
     * Given: Valid user ID
     * When: DELETE request is sent to /api/v1/users/:id
     * Then: User is deleted, returns 204 No Content
     */
    @Test
    void testDeleteUser_Success() throws Exception {
        // Arrange
        Long userId = 1L;
        doNothing().when(userMgmtService).deleteUser(userId);

        // Act & Assert
        mockMvc.perform(delete("/api/v1/users/{id}", userId))
                .andExpect(status().isNoContent());

        verify(userMgmtService, times(1)).deleteUser(userId);
    }

    /**
     * AC 7: Negative - Delete User with Invalid ID
     * Given: Invalid or non-existent user ID
     * When: DELETE request is sent to /api/v1/users/:id
     * Then: Returns 404 Not Found
     */
    @Test
    void testDeleteUser_UserNotFound() throws Exception {
        // Arrange
        Long userId = 999L;
        doThrow(new ResourceNotFoundException("User not found with id: " + userId))
                .when(userMgmtService).deleteUser(userId);

        // Act & Assert
        mockMvc.perform(delete("/api/v1/users/{id}", userId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("User not found with id: 999"));
    }

    /**
     * AC 5: Positive - Get Users Filtered by Role
     * Given: Valid role filter (Student or Instructor)
     * When: GET request is sent to /api/v1/users?role=Student
     * Then: Returns filtered list of users, 200 OK
     */
    @Test
    void testGetAllUsers_WithRoleFilter() throws Exception {
        // Arrange
        List<UserRegistrationResponseDTO> students = Arrays.asList(
                UserRegistrationResponseDTO.builder()
                        .id(1L)
                        .username("student1")
                        .name("Student One")
                        .email("student1@eduveda.com")
                        .role("Student")
                        .build(),
                UserRegistrationResponseDTO.builder()
                        .id(2L)
                        .username("student2")
                        .name("Student Two")
                        .email("student2@eduveda.com")
                        .role("Student")
                        .build());

        when(userMgmtService.getUsersByRole("Student")).thenReturn(students);

        // Act & Assert
        mockMvc.perform(get("/api/v1/users")
                .param("role", "Student"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].role").value("Student"))
                .andExpect(jsonPath("$[1].role").value("Student"));

        verify(userMgmtService, times(1)).getUsersByRole("Student");
    }

    /**
     * AC 5: Negative - Get Users with Invalid Role Filter
     * Given: Invalid role filter
     * When: GET request is sent to /api/v1/users?role=InvalidRole
     * Then: Returns 400 Bad Request
     */
    @Test
    void testGetAllUsers_InvalidRoleFilter() throws Exception {
        // Act & Assert
        mockMvc.perform(get("/api/v1/users")
                .param("role", "InvalidRole"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());
    }
}
