package com.eduveda.usermanagement.controller;

import com.eduveda.usermanagement.util.JwtUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Unit tests for AuthController - Logout functionality
 * Tests AC 3 (User Logout)
 */
@WebMvcTest(AuthController.class)
class AuthControllerLogoutTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private AuthenticationManager authenticationManager;

    @MockBean
    private UserDetailsService userDetailsService;

    @MockBean
    private JwtUtil jwtUtil;

    /**
     * AC 3: Positive - User Logout with Valid Token
     * Given: Authenticated user session with valid token
     * When: POST request is sent to /api/v1/auth/logout
     * Then: Returns 200 OK with success message
     */
    @Test
    void testLogout_WithValidToken() throws Exception {
        // Arrange
        String token = "eyJhbGciOiJIUzUxMiJ9.validtoken";
        String username = "instructor";

        when(jwtUtil.extractUsername(token)).thenReturn(username);

        // Act & Assert
        mockMvc.perform(post("/api/v1/auth/logout")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Logged out successfully"))
                .andExpect(jsonPath("$.username").value(username));
    }

    /**
     * AC 3: Positive - User Logout without Token (Client-side logout)
     * Given: No token provided
     * When: POST request is sent to /api/v1/auth/logout
     * Then: Returns 200 OK (allows client-side logout)
     */
    @Test
    void testLogout_WithoutToken() throws Exception {
        // Act & Assert
        mockMvc.perform(post("/api/v1/auth/logout")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Logged out successfully"));
    }

    /**
     * AC 3: Negative - User Logout with Invalid Token
     * Given: Invalid or expired token
     * When: POST request is sent to /api/v1/auth/logout
     * Then: Returns 200 OK (graceful handling for client-side logout)
     * 
     * Note: Current implementation returns 200 even for invalid tokens
     * to support client-side logout. For production, consider returning
     * 401 if token blacklist is implemented.
     */
    @Test
    void testLogout_WithInvalidToken() throws Exception {
        // Arrange
        String invalidToken = "invalid.token.here";

        when(jwtUtil.extractUsername(anyString()))
                .thenThrow(new RuntimeException("Invalid token"));

        // Act & Assert
        mockMvc.perform(post("/api/v1/auth/logout")
                .header("Authorization", "Bearer " + invalidToken)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Logged out successfully"));
    }

    /**
     * AC 3: Edge Case - Logout with Malformed Authorization Header
     * Given: Authorization header without "Bearer " prefix
     * When: POST request is sent to /api/v1/auth/logout
     * Then: Returns 200 OK (graceful handling)
     */
    @Test
    void testLogout_WithMalformedHeader() throws Exception {
        // Act & Assert
        mockMvc.perform(post("/api/v1/auth/logout")
                .header("Authorization", "InvalidFormat")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Logged out successfully"));
    }
}
