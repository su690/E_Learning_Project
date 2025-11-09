package com.eduveda.usermanagement.dto;

import lombok.Builder;
import lombok.Data;

/**
 * Response DTO for role information
 * Used when returning role data to clients
 */
@Data
@Builder
public class RoleResponseDTO {
    private Long id;
    private String name;
    private String description;
}
