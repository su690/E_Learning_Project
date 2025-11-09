package com.eduveda.usermanagement.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.eduveda.usermanagement.dto.ErrorResponse;
import com.eduveda.usermanagement.dto.UserRegistrationRequestDTO;
import com.eduveda.usermanagement.dto.UserRegistrationResponseDTO;
import com.eduveda.usermanagement.dto.UserUpdateDTO;
import com.eduveda.usermanagement.exception.ResourceNotFoundException;
import com.eduveda.usermanagement.exception.UserAlreadyExistsException;
import com.eduveda.usermanagement.service.api.UserMgmtService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * User Controller
 * Handles user registration and user management operations
 */
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "User Management", description = "User registration and profile management APIs")
public class UserController {

    private final UserMgmtService userMgmtService;

    /**
     * Register new user (signup endpoint)
     * Public endpoint - no authentication required
     *
     * @param request        User registration details
     * @param servletRequest HTTP servlet request for error tracking
     * @return Registered user details (excluding password)
     */
    @PostMapping
    @Operation(summary = "Register new user (Signup)", description = "Create a new user account with Student or Instructor role", security = {
            @SecurityRequirement(name = "") }, responses = {
                    @ApiResponse(responseCode = "201", description = "User successfully registered"),
                    @ApiResponse(responseCode = "409", description = "User already exists"),
                    @ApiResponse(responseCode = "400", description = "Invalid input data")
            })
    public ResponseEntity<?> registerUser(
            @Valid @RequestBody UserRegistrationRequestDTO request,
            HttpServletRequest servletRequest) {

        log.info("Registration request received for username: {} with role: {}",
                request.getUsername(), request.getRole()); // Changed from getRoleType() to getRole()

        try {
            // Check if user already exists
            if (userMgmtService.isNewUser(request.getUsername())) {
                UserRegistrationResponseDTO response = userMgmtService.registerNewUser(request);
                log.info("User registered successfully: {}", request.getUsername());
                return ResponseEntity.status(HttpStatus.CREATED).body(response);
            } else {
                log.warn("Registration attempt for existing user: {}", request.getUsername());
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ErrorResponse.of(
                                HttpStatus.CONFLICT,
                                "User already exists. Please login.",
                                servletRequest.getRequestURI()));
            }

        } catch (UserAlreadyExistsException e) {
            log.warn("User already exists: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ErrorResponse.of(
                            HttpStatus.CONFLICT,
                            e.getMessage(),
                            servletRequest.getRequestURI()));
        } catch (Exception e) {
            log.error("Error registering user: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ErrorResponse.of(
                            HttpStatus.INTERNAL_SERVER_ERROR,
                            "Error registering user: " + e.getMessage(),
                            servletRequest.getRequestURI()));
        }
    }

    /**
     * Get user by ID
     * Requires authentication
     *
     * @param id             User ID
     * @param servletRequest HTTP servlet request for error tracking
     * @return User details
     */
    @GetMapping("/{id}")
    @Operation(summary = "Get user by ID", description = "Retrieve user details by user ID")
    public ResponseEntity<?> getUserById(
            @PathVariable Long id,
            HttpServletRequest servletRequest) {
        try {
            UserRegistrationResponseDTO user = userMgmtService.getUserById(id);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            log.error("Error fetching user with ID {}: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ErrorResponse.of(
                            HttpStatus.NOT_FOUND,
                            "User not found with ID: " + id,
                            servletRequest.getRequestURI()));
        }
    }

    /**
     * Get all users or filter by role
     * Requires authentication (Admin only)
     *
     * @param role Optional role filter (Student, Instructor)
     * @return List of all users or filtered by role
     */
    @GetMapping
    @Operation(summary = "Get all users", description = "Retrieve list of all registered users or filter by role")
    public ResponseEntity<?> getAllUsers(@RequestParam(required = false) String role) {
        try {
            if (role != null && !role.isBlank()) {
                // Validate role parameter
                if (!List.of("Student", "Instructor", "Admin").contains(role)) {
                    return ResponseEntity.badRequest()
                            .body(ErrorResponse.of(
                                    HttpStatus.BAD_REQUEST,
                                    "Invalid role: " + role + ". Valid roles are: Student, Instructor, Admin",
                                    "/api/v1/users"));
                }
                log.info("Fetching users with role: {}", role);
                return ResponseEntity.ok(userMgmtService.getUsersByRole(role));
            }
            return ResponseEntity.ok(userMgmtService.getAllUsers());
        } catch (Exception e) {
            log.error("Error fetching users: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ErrorResponse.of(
                            HttpStatus.INTERNAL_SERVER_ERROR,
                            "Error fetching users: " + e.getMessage(),
                            "/api/v1/users"));
        }
    }

    /**
     * Update user profile
     * Requires authentication - users can update their own profile
     *
     * @param id             User ID to update
     * @param request        Updated user details
     * @param servletRequest HTTP servlet request for error tracking
     * @return Updated user details
     */
    @PutMapping("/{id}")
    @Operation(summary = "Update user profile", description = "Update user profile information", responses = {
            @ApiResponse(responseCode = "200", description = "User profile updated successfully"),
            @ApiResponse(responseCode = "404", description = "User not found"),
            @ApiResponse(responseCode = "400", description = "Invalid input data"),
            @ApiResponse(responseCode = "409", description = "Email already exists")
    })
    public ResponseEntity<?> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UserUpdateDTO request,
            HttpServletRequest servletRequest) {

        log.info("Update request received for user ID: {}", id);

        try {
            UserRegistrationResponseDTO updated = userMgmtService.updateUser(id, request);
            log.info("User updated successfully: {}", updated.getUsername());
            return ResponseEntity.ok(updated);

        } catch (ResourceNotFoundException e) {
            log.warn("User not found: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ErrorResponse.of(
                            HttpStatus.NOT_FOUND,
                            e.getMessage(),
                            servletRequest.getRequestURI()));

        } catch (UserAlreadyExistsException e) {
            log.warn("Email already exists: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ErrorResponse.of(
                            HttpStatus.CONFLICT,
                            e.getMessage(),
                            servletRequest.getRequestURI()));

        } catch (Exception e) {
            log.error("Error updating user: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ErrorResponse.of(
                            HttpStatus.INTERNAL_SERVER_ERROR,
                            "Error updating user: " + e.getMessage(),
                            servletRequest.getRequestURI()));
        }
    }

    /**
     * Delete user
     * Requires authentication - Admin only
     *
     * @param id             User ID to delete
     * @param servletRequest HTTP servlet request for error tracking
     * @return 204 No Content on success
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')") // Restrict to admins only
    @Operation(summary = "Delete user", description = "Delete user account (Admin only)", responses = {
            @ApiResponse(responseCode = "204", description = "User deleted successfully"),
            @ApiResponse(responseCode = "404", description = "User not found"),
            @ApiResponse(responseCode = "403", description = "Forbidden - Admin access required")
    })
    public ResponseEntity<?> deleteUser(
            @PathVariable Long id,
            HttpServletRequest servletRequest) {

        log.info("Delete request received for user ID: {}", id);

        try {
            userMgmtService.deleteUser(id);
            log.info("User deleted successfully with ID: {}", id);
            return ResponseEntity.noContent().build(); // 204 No Content

        } catch (ResourceNotFoundException e) {
            log.warn("User not found: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ErrorResponse.of(
                            HttpStatus.NOT_FOUND,
                            e.getMessage(),
                            servletRequest.getRequestURI()));

        } catch (Exception e) {
            log.error("Error deleting user: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ErrorResponse.of(
                            HttpStatus.INTERNAL_SERVER_ERROR,
                            "Error deleting user: " + e.getMessage(),
                            servletRequest.getRequestURI()));
        }
    }
}
