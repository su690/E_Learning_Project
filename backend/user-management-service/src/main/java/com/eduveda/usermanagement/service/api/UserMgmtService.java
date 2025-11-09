package com.eduveda.usermanagement.service.api;

import com.eduveda.usermanagement.dto.UserRegistrationRequestDTO;
import com.eduveda.usermanagement.dto.UserRegistrationResponseDTO;
import com.eduveda.usermanagement.dto.UserUpdateDTO;

import java.util.List;

/**
 * Service interface for User management operations
 * Handles user registration and user queries
 */
public interface UserMgmtService {

    /**
     * Register a new user
     * If user exists with different role, adds new role to existing user
     * 
     * @param userReqDTO User registration details
     * @return Registered user details
     */
    UserRegistrationResponseDTO registerNewUser(UserRegistrationRequestDTO userReqDTO);

    /**
     * Check if username is available (user doesn't exist)
     * 
     * @param userName Username to check
     * @return true if username is available, false if already taken
     */
    boolean isNewUser(String userName);

    /**
     * Get user by ID
     * 
     * @param id User ID
     * @return User details
     */
    UserRegistrationResponseDTO getUserById(Long id);

    /**
     * Get all users
     * 
     * @return List of all users
     */
    List<UserRegistrationResponseDTO> getAllUsers();

    /**
     * Update user profile
     * 
     * @param id        User ID
     * @param updateDTO Updated user details
     * @return Updated user details
     */
    UserRegistrationResponseDTO updateUser(Long id, UserUpdateDTO updateDTO);

    /**
     * Delete user by ID
     * 
     * @param id User ID to delete
     */
    void deleteUser(Long id);

    /**
     * Get users filtered by role
     * 
     * @param role Role name (Student, Instructor)
     * @return List of users with specified role
     */
    List<UserRegistrationResponseDTO> getUsersByRole(String role);
}
