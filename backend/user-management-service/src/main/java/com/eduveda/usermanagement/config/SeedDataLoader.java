package com.eduveda.usermanagement.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.eduveda.usermanagement.dto.RoleRequestDTO;
import com.eduveda.usermanagement.dto.UserRegistrationRequestDTO;
import com.eduveda.usermanagement.entity.Role;
import com.eduveda.usermanagement.enums.RoleType;
import com.eduveda.usermanagement.service.api.RoleService;
import com.eduveda.usermanagement.service.api.UserMgmtService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Seed data loader for initial application setup
 * Creates default roles (Student, Instructor) and sample users on first startup
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class SeedDataLoader implements CommandLineRunner {

    private final UserMgmtService userMgmtService;
    private final RoleService roleService;

    @Override
    public void run(String... args) throws Exception {
        log.info("Starting seed data initialization for User Management Service...");

        // Create or fetch roles for EduVeda LMS (Student and Instructor only)
        Role instructorRole = roleService.seedRoleData(RoleRequestDTO.builder()
                .name(RoleType.ROLE_INSTRUCTOR)
                .description("Instructor role for course creators and teachers")
                .build());
        log.info("Instructor role initialized: {}", instructorRole.getName());

        Role studentRole = roleService.seedRoleData(RoleRequestDTO.builder()
                .name(RoleType.ROLE_STUDENT)
                .description("Student role for learners")
                .build());
        log.info("Student role initialized: {}", studentRole.getName());

        // Create sample instructor user (matches frontend field structure)
        if (userMgmtService.isNewUser("instructor")) {
            UserRegistrationRequestDTO instructorUser = new UserRegistrationRequestDTO(
                    "instructor",
                    "Instructor@123",
                    "instructor@eduveda.com",
                    "John Doe",
                    "Instructor"); // Frontend role value (not ROLE_INSTRUCTOR)
            userMgmtService.registerNewUser(instructorUser);
            log.info("Sample instructor user created: instructor@eduveda.com");
        } else {
            log.info("Instructor user already exists, skipping creation");
        }

        // Create sample student user (matches frontend field structure)
        if (userMgmtService.isNewUser("student")) {
            UserRegistrationRequestDTO studentUser = new UserRegistrationRequestDTO(
                    "student",
                    "Student@123",
                    "student@eduveda.com",
                    "Jane Smith",
                    "Student"); // Frontend role value (not ROLE_STUDENT)
            userMgmtService.registerNewUser(studentUser);
            log.info("Sample student user created: student@eduveda.com");
        } else {
            log.info("Student user already exists, skipping creation");
        }

        log.info("Seed data initialization completed successfully!");
    }
}
