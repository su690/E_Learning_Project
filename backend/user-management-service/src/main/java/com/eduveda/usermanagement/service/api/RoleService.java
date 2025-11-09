package com.eduveda.usermanagement.service.api;

import com.eduveda.usermanagement.dto.RoleRequestDTO;
import com.eduveda.usermanagement.dto.RoleResponseDTO;
import com.eduveda.usermanagement.entity.Role;
import com.eduveda.usermanagement.enums.RoleType;

import java.util.List;

/**
 * Service interface for Role management operations
 * Handles role CRUD operations and role assignment
 */
public interface RoleService {

    /**
     * Create a new role
     * 
     * @param request Role creation request
     * @return Created role details
     */
    RoleResponseDTO createRole(RoleRequestDTO request);

    /**
     * Get role by ID
     * 
     * @param id Role ID
     * @return Role details
     */
    RoleResponseDTO getRoleById(Long id);

    /**
     * Get all roles
     * 
     * @return List of all roles
     */
    List<RoleResponseDTO> getAllRoles();

    /**
     * Update existing role
     * 
     * @param id      Role ID to update
     * @param request Updated role details
     * @return Updated role details
     */
    RoleResponseDTO updateRole(Long id, RoleRequestDTO request);

    /**
     * Delete role by ID
     * 
     * @param id Role ID to delete
     */
    void deleteRole(Long id);

    /**
     * Get role entity by role type
     * 
     * @param roleType Role type (ROLE_STUDENT, ROLE_INSTRUCTOR, ROLE_ADMIN)
     * @return Role entity
     */
    Role getRoleByName(RoleType roleType);

    /**
     * Seed role data during application startup
     * Creates role if it doesn't exist, returns existing role if found
     * 
     * @param request Role seed data
     * @return Created or existing role entity
     */
    Role seedRoleData(RoleRequestDTO request);
}
