package com.eduveda.usermanagement.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Builder;
import lombok.Data;
import com.eduveda.usermanagement.enums.RoleType;

/**
 * Request DTO for creating or updating roles
 * Used by role management endpoints
 */
@Data
@Builder
public class RoleRequestDTO {

    @NotNull(message = "Role name is required")
    private RoleType name;

    private String description;
}
