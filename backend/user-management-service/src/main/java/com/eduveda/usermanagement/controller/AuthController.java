package com.eduveda.usermanagement.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.eduveda.usermanagement.dto.AuthRequestDTO;
import com.eduveda.usermanagement.dto.AuthResponseDTO;
import com.eduveda.usermanagement.dto.CustomUserDetails;
import com.eduveda.usermanagement.dto.ErrorResponse;
import com.eduveda.usermanagement.util.JwtUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.*;

/**
 * Authentication Controller
 * Handles user login and JWT token generation
 */
@RestController
@RequestMapping("/api/v1/auth")
@Slf4j
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "User authentication and login APIs")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;

    @Value("${eureka.instance.instance-id:user-management-service}")
    private String instanceId;

    @Value("${spring.application.name:user-management-service}")
    private String appName;

    @Value("${server.port:8080}")
    private String serverPort;

    /**
     * Login endpoint - Authenticates user and returns JWT token
     * 
     * @param request        Login credentials (username/email and password)
     * @param servletRequest HTTP servlet request for error tracking
     * @return JWT token and user details if successful
     */
    @PostMapping("/login")
    @Operation(summary = "User login", description = "Authenticate user with username/email and password, returns JWT token", security = {
            @SecurityRequirement(name = "") })
    public ResponseEntity<?> login(@RequestBody AuthRequestDTO request, HttpServletRequest servletRequest) {
        try {
            log.info("Login attempt for user: {}", request.getUsername());

            // Authenticate user credentials
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

            // Load user details for token generation
            CustomUserDetails user = (CustomUserDetails) userDetailsService.loadUserByUsername(request.getUsername());

            // Generate JWT token
            String token = jwtUtil.generateToken(user);

            // Extract primary role (first authority)
            String authority = user.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .findFirst()
                    .orElse("ROLE_STUDENT");

            String role = switch (authority) {
                case "ROLE_INSTRUCTOR" -> "Instructor";
                case "ROLE_STUDENT" -> "Student";
                default -> "Student";
            };

            // Build response matching frontend Auth.jsx expectations
            AuthResponseDTO response = AuthResponseDTO.builder()
                    .jwt(token)
                    .userId(user.getUsername())
                    .name(user.getName())
                    .role(role)
                    .email(user.getEmail())
                    .build();

            log.info("Login successful for user: {} with role: {}", user.getUsername(), role);

            return ResponseEntity.ok(response);

        } catch (BadCredentialsException e) {
            log.error("Invalid credentials for user: {}", request.getUsername());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ErrorResponse.of(
                            HttpStatus.UNAUTHORIZED,
                            "Invalid email or password",
                            servletRequest.getRequestURI()));
        } catch (Exception e) {
            log.error("Authentication error: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ErrorResponse.of(
                            HttpStatus.INTERNAL_SERVER_ERROR,
                            "Authentication error: " + e.getMessage(),
                            servletRequest.getRequestURI()));
        }
    }

    /**
     * Logout endpoint - Invalidates user's JWT token
     * 
     * NOTE: This is a client-side logout implementation.
     * For production, consider implementing:
     * - Redis-based token blacklist
     * - Short-lived access tokens with refresh tokens
     * 
     * @param servletRequest HTTP servlet request
     * @return Success message
     */
    @PostMapping("/logout")
    @Operation(summary = "User logout", description = "Logout user and invalidate security token")
    public ResponseEntity<?> logout(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            HttpServletRequest servletRequest) {

        try {
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                String username = jwtUtil.extractUsername(token);

                log.info("Logout request for user: {}", username);

                // TODO: Implement token blacklist in Redis for production
                // tokenBlacklistService.blacklistToken(token);

                log.info("User logged out successfully: {}", username);
                return ResponseEntity.ok(new LogoutResponse("Logged out successfully", username));
            }

            // If no token provided, still return success (client-side logout)
            log.info("Logout request without token");
            return ResponseEntity.ok(new LogoutResponse("Logged out successfully", null));

        } catch (Exception e) {
            log.error("Logout error: {}", e.getMessage(), e);
            // Even if token is invalid, return success for client-side logout
            return ResponseEntity.ok(new LogoutResponse("Logged out successfully", null));
        }
    }

    /**
     * Simple response DTO for logout endpoint
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    private static class LogoutResponse {
        private String message;
        private String username;
    }
}
