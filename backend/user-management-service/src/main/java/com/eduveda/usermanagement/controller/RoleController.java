package com.eduveda.usermanagement.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.eduveda.usermanagement.dto.ErrorResponse;
import com.eduveda.usermanagement.dto.RoleRequestDTO;
import com.eduveda.usermanagement.dto.RoleResponseDTO;
import com.eduveda.usermanagement.service.api.RoleService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Role Controller
 * Handles role management operations (Authenticated users)
 */
@RestController
@RequestMapping("/api/v1/roles")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Role Management", description = "Role CRUD operations")
public class RoleController {

    private final RoleService roleService;

    /**
     * Create new role
     * Requires authentication
     * 
     * @param request        Role details
     * @param servletRequest HTTP servlet request for error tracking
     * @return Created role details
     */
    @PostMapping
    @Operation(summary = "Create new role", description = "Create a new role in the system")
    public ResponseEntity<?> createRole(
            @Valid @RequestBody RoleRequestDTO request,
            HttpServletRequest servletRequest) {
        try {
            log.info("Creating new role: {}", request.getName());
            RoleResponseDTO response = roleService.createRole(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            log.error("Error creating role: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ErrorResponse.of(
                            HttpStatus.INTERNAL_SERVER_ERROR,
                            e.getMessage(),
                            servletRequest.getRequestURI()));
        }
    }

    /**
     * Get role by ID
     * Requires authentication
     * 
     * @param id             Role ID
     * @param servletRequest HTTP servlet request for error tracking
     * @return Role details
     */
    @GetMapping("/{id}")
    @Operation(summary = "Get role by ID", description = "Retrieve role details by ID")
    public ResponseEntity<?> getRole(@PathVariable Long id, HttpServletRequest servletRequest) {
        try {
            RoleResponseDTO response = roleService.getRoleById(id);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error fetching role with ID {}: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ErrorResponse.of(
                            HttpStatus.NOT_FOUND,
                            e.getMessage(),
                            servletRequest.getRequestURI()));
        }
    }

    /**
     * Get all roles
     * Requires authentication
     * 
     * @return List of all roles
     */
    @GetMapping
    @Operation(summary = "Get all roles", description = "Retrieve list of all roles")
    public ResponseEntity<List<RoleResponseDTO>> getAllRoles() {
        log.info("Fetching all roles");
        return ResponseEntity.ok(roleService.getAllRoles());
    }

    /**
     * Update role
     * Requires authentication
     * 
     * @param id             Role ID to update
     * @param request        Updated role details
     * @param servletRequest HTTP servlet request for error tracking
     * @return Updated role details
     */
    @PutMapping("/{id}")
    @Operation(summary = "Update role", description = "Update existing role details")
    public ResponseEntity<?> updateRole(
            @PathVariable Long id,
            @Valid @RequestBody RoleRequestDTO request,
            HttpServletRequest servletRequest) {
        try {
            log.info("Updating role with ID: {}", id);
            RoleResponseDTO response = roleService.updateRole(id, request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error updating role with ID {}: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ErrorResponse.of(
                            HttpStatus.NOT_FOUND,
                            e.getMessage(),
                            servletRequest.getRequestURI()));
        }
    }

    /**
     * Delete role
     * Requires authentication
     * 
     * @param id             Role ID to delete
     * @param servletRequest HTTP servlet request for error tracking
     * @return No content if successful
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete role", description = "Delete a role from the system")
    public ResponseEntity<?> deleteRole(@PathVariable Long id, HttpServletRequest servletRequest) {
        try {
            log.info("Deleting role with ID: {}", id);
            roleService.deleteRole(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            log.error("Error deleting role with ID {}: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ErrorResponse.of(
                            HttpStatus.NOT_FOUND,
                            e.getMessage(),
                            servletRequest.getRequestURI()));
        }
    }
}
