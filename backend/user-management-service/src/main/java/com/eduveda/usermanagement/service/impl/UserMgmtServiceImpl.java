package com.eduveda.usermanagement.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.eduveda.usermanagement.dto.UserRegistrationRequestDTO;
import com.eduveda.usermanagement.dto.UserRegistrationResponseDTO;
import com.eduveda.usermanagement.dto.UserUpdateDTO;
import com.eduveda.usermanagement.entity.Role;
import com.eduveda.usermanagement.entity.User;
import com.eduveda.usermanagement.enums.RoleType;
import com.eduveda.usermanagement.exception.ResourceNotFoundException;
import com.eduveda.usermanagement.exception.UserAlreadyExistsException;
import com.eduveda.usermanagement.repository.UserRepository;
import com.eduveda.usermanagement.service.api.RoleService;
import com.eduveda.usermanagement.service.api.UserMgmtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import java.util.stream.Collectors;

/**
 * Implementation of UserMgmtService
 * Handles user registration, user queries, and user management
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserMgmtServiceImpl implements UserMgmtService {

    private final UserRepository userRepository;
    private final RoleService roleService;
    private final PasswordEncoder passwordEncoder;

    @Override
    public UserRegistrationResponseDTO registerNewUser(UserRegistrationRequestDTO userReqDTO) {
        // Validate that role is provided
        if (userReqDTO.getRole() == null || userReqDTO.getRole().trim().isEmpty()) {
            throw new IllegalArgumentException("Role is required for user registration");
        }

        // Convert frontend role string to backend RoleType enum
        // Frontend sends "Student" or "Instructor", convert to ROLE_STUDENT or
        // ROLE_INSTRUCTOR
        RoleType roleType;
        if ("Student".equalsIgnoreCase(userReqDTO.getRole())) {
            roleType = RoleType.ROLE_STUDENT;
        } else if ("Instructor".equalsIgnoreCase(userReqDTO.getRole())) {
            roleType = RoleType.ROLE_INSTRUCTOR;
        } else {
            throw new IllegalArgumentException("Invalid role: " + userReqDTO.getRole() + ". Valid roles are: Student, Instructor");
        }

        // Get the role entity - this ensures the role exists
        Role role = roleService.getRoleByName(roleType);
        if (role == null) {
            throw new IllegalStateException("Role " + roleType + " not found in database. Please ensure roles are properly seeded.");
        }

        // Check if user already exists
        Optional<User> existingUser = userRepository.findByUsername(userReqDTO.getUsername());
        User savedUser = null;

        if (existingUser.isPresent()) {
            // User exists - throw exception
            log.error("User {} already exists", userReqDTO.getUsername());
            throw new UserAlreadyExistsException(
                    userReqDTO.getUsername() + " already exists");
        } else {
            // New user - create account
            User user = User.builder()
                    .username(userReqDTO.getUsername())
                    .password(passwordEncoder.encode(userReqDTO.getPassword())) // BCrypt hash
                    .name(userReqDTO.getName())
                    .email(userReqDTO.getEmail())
                    .userRole(role)
                    .role(userReqDTO.getRole())
                    .build();

            savedUser = userRepository.save(user);
            log.info("New user registered: {} with role {}", savedUser.getUsername(), roleType);
        }

        // Build welcome message
        String welcomeMessage = String.format("Welcome %s to EduVeda LMS! Start your learning journey today.",
                savedUser.getName());

        // Convert role enum back to simple string for frontend
        String roleName = savedUser.getUserRole().getName().name().replace("ROLE_", "");

        // Convert to response DTO
        return UserRegistrationResponseDTO.builder()
                .id(savedUser.getId())
                .username(savedUser.getUsername())
                .name(savedUser.getName())
                .email(savedUser.getEmail())
                .role(roleName)
                .userMessage(welcomeMessage)
                .build();
    }



    @Override
    public boolean isNewUser(String userName) {
        boolean isNew = !userRepository.existsByUsername(userName);
        log.debug("Is new user {}: {}", userName, isNew);
        return isNew;
    }

    @Override
    public UserRegistrationResponseDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        return mapToResponseDTO(user);
    }

    @Override
    public List<UserRegistrationResponseDTO> getAllUsers() {
        List<User> users = userRepository.findAll();
        log.info("Fetched {} users", users.size());

        return users.stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserRegistrationResponseDTO updateUser(Long id, UserUpdateDTO updateDTO) {
        log.info("Updating user with ID: {}", id);

        // Find existing user
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        // Update name if provided
        if (updateDTO.getName() != null && !updateDTO.getName().isBlank()) {
            user.setName(updateDTO.getName());
        }

        // Update email if provided and different
        if (updateDTO.getEmail() != null && !updateDTO.getEmail().equals(user.getEmail())) {
            // Check if new email is already taken
            Optional<User> existingUser = userRepository.findByEmail(updateDTO.getEmail());
            if (existingUser.isPresent() && !existingUser.get().getId().equals(id)) {
                throw new UserAlreadyExistsException("Email already exists: " + updateDTO.getEmail());
            }
            user.setEmail(updateDTO.getEmail());
        }

        // Update password if provided
        if (updateDTO.getPassword() != null && !updateDTO.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(updateDTO.getPassword()));
            log.info("Password updated for user: {}", user.getUsername());
        }

        // Save updated user
        User updatedUser = userRepository.save(user);
        log.info("User updated successfully: {}", updatedUser.getUsername());

        return mapToResponseDTO(updatedUser);
    }

    @Override
    @Transactional
    public void deleteUser(Long id) {
        log.info("Deleting user with ID: {}", id);

        // Check if user exists
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        // Delete user (cascade will handle user_roles)
        userRepository.delete(user);
        log.info("User deleted successfully: {} (ID: {})", user.getUsername(), id);
    }

    @Override
    public List<UserRegistrationResponseDTO> getUsersByRole(String roleName) {
        log.info("Fetching users with role: {}", roleName);

        // Convert roleName to RoleType enum (e.g., "Student" -> "ROLE_STUDENT")
        RoleType roleType;
        try {
            roleType = RoleType.valueOf("ROLE_" + roleName.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid role: " + roleName + ". Valid roles are: Student, Instructor");
        }

        // Get all users and filter by role
        List<User> allUsers = userRepository.findAll();
        List<User> filteredUsers = allUsers.stream()
                .filter(user -> user.getUserRole().getName() == roleType)
                .collect(Collectors.toList());

        log.info("Found {} users with role: {}", filteredUsers.size(), roleName);

        return filteredUsers.stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    /**
     * Map User entity to UserRegistrationResponseDTO
     * 
     * @param user User entity
     * @return UserRegistrationResponseDTO
     */
    private UserRegistrationResponseDTO mapToResponseDTO(User user) {
        // Convert role enum to simple string (remove ROLE_ prefix)
        String roleName = user.getUserRole().getName().name().replace("ROLE_", "");

        return UserRegistrationResponseDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .name(user.getName())
                .email(user.getEmail())
                .role(roleName)
                .build();
    }
}
