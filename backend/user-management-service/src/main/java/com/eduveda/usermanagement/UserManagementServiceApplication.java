package com.eduveda.usermanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import lombok.extern.slf4j.Slf4j;

/**
 * User Management Service Application
 * Main entry point for the EduVeda User Management Microservice
 * Handles authentication, authorization, and user profile management
 */
@SpringBootApplication
@EnableDiscoveryClient
@Slf4j
public class UserManagementServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(UserManagementServiceApplication.class, args);
        log.info("=================================================");
        log.info("UserManagementService started successfully!");
        log.info("EduVeda LMS - User Management Microservice");
        log.info("=================================================");
    }
}
