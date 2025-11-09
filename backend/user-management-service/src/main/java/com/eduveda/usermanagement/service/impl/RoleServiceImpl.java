package com.eduveda.usermanagement.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.eduveda.usermanagement.dto.RoleRequestDTO;
import com.eduveda.usermanagement.dto.RoleResponseDTO;
import com.eduveda.usermanagement.entity.Role;
import com.eduveda.usermanagement.enums.RoleType;
import com.eduveda.usermanagement.exception.ResourceNotFoundException;
import com.eduveda.usermanagement.repository.RoleRepository;
import com.eduveda.usermanagement.service.api.RoleService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Implementation of RoleService
 * Handles role CRUD operations and role management
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RoleServiceImpl implements RoleService {

    private final RoleRepository roleRepository;

    @Override
    public RoleResponseDTO createRole(RoleRequestDTO request) {
        // Check if role already exists
        Optional<Role> roleEntity = roleRepository.findByName(request.getName());

        if (roleEntity.isEmpty()) {
            // Create new role
            Role role = Role.builder()
                    .name(request.getName())
                    .description(request.getDescription())
                    .build();

            Role savedRole = roleRepository.save(role);
            log.info("Role created successfully: {}", savedRole.getName());
            return mapToDTO(savedRole);
        }

        // Return existing role
        log.warn("Role already exists: {}", roleEntity.get().getName().toString());
        return mapToDTO(roleEntity.get());
    }

    @Override
    public Role seedRoleData(RoleRequestDTO request) {
        // Check if role already exists
        Optional<Role> roleEntity = roleRepository.findByName(request.getName());

        if (roleEntity.isEmpty()) {
            // Create new role for seed data
            Role role = Role.builder()
                    .name(request.getName())
                    .description(request.getDescription())
                    .build();

            Role savedRole = roleRepository.save(role);
            log.info("Seed role created: {}", savedRole.getName());
            return savedRole;
        }

        // Return existing role
        log.debug("Seed role already exists: {}", roleEntity.get().getName());
        return roleEntity.get();
    }

    @Override
    public RoleResponseDTO getRoleById(Long id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + id));
        return mapToDTO(role);
    }

    @Override
    public List<RoleResponseDTO> getAllRoles() {
        List<Role> roles = roleRepository.findAll();
        log.debug("Fetched {} roles", roles.size());
        return roles.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public RoleResponseDTO updateRole(Long id, RoleRequestDTO request) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + id));

        // Update role details
        role.setName(request.getName());
        role.setDescription(request.getDescription());

        Role updatedRole = roleRepository.save(role);
        log.info("Role updated successfully: {}", updatedRole.getName());
        return mapToDTO(updatedRole);
    }

    @Override
    public void deleteRole(Long id) {
        if (!roleRepository.existsById(id)) {
            throw new ResourceNotFoundException("Role not found with id: " + id);
        }
        roleRepository.deleteById(id);
        log.info("Role deleted successfully with id: {}", id);
    }

    @Override
    public Role getRoleByName(RoleType roleType) {
        Role role = roleRepository.findByName(roleType)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleType.toString()));
        return role;
    }

    /**
     * Map Role entity to RoleResponseDTO
     * 
     * @param role Role entity
     * @return RoleResponseDTO
     */
    private RoleResponseDTO mapToDTO(Role role) {
        return RoleResponseDTO.builder()
                .id(role.getId())
                .name(role.getName().toString())
                .description(role.getDescription())
                .build();
    }
}
