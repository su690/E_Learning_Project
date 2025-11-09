package com.eduveda.usermanagement.entity;

import jakarta.persistence.*;
import lombok.*;
import com.eduveda.usermanagement.enums.RoleType;

/**
 * Role entity representing user roles in the system
 * Supports ROLE_STUDENT, ROLE_INSTRUCTOR, and ROLE_ADMIN
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Builder
@Table(name = "roles")
public class Role {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(unique = true, nullable = false)
    private RoleType name;

    @Column(length = 500)
    private String description;
}
