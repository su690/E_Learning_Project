package com.eduveda.usermanagement.enums;

/**
 * Enum representing user roles in the EduVeda LMS
 * Used for role-based access control and authorization
 */
public enum RoleType {
    ROLE_INSTRUCTOR("Instructor role for course creators and teachers"),
    ROLE_STUDENT("Student role for learners who enroll in courses");

    private final String description;

    RoleType(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }

    public String getName() {
        return this.name();
    }
}
