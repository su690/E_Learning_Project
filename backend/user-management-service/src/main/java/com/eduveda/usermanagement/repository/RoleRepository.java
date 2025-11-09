package com.eduveda.usermanagement.repository;

import com.eduveda.usermanagement.entity.Role;
import com.eduveda.usermanagement.enums.RoleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository interface for Role entity
 * Provides CRUD operations and custom queries for roles
 */
@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {

    /**
     * Find a role by its type (ROLE_STUDENT, ROLE_INSTRUCTOR, ROLE_ADMIN)
     * 
     * @param name the role type to search for
     * @return Optional containing the role if found
     */
    Optional<Role> findByName(RoleType name);
}
