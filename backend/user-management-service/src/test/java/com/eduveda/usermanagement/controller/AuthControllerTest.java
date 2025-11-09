package com.eduveda.usermanagement.controller;

import com.eduveda.usermanagement.dto.AuthRequestDTO;
import com.eduveda.usermanagement.dto.AuthResponseDTO;
import com.eduveda.usermanagement.dto.CustomUserDetails;
import com.eduveda.usermanagement.entity.Role;
import com.eduveda.usermanagement.entity.User;
import com.eduveda.usermanagement.enums.RoleType;
import com.eduveda.usermanagement.util.JwtUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;
import java.util.Set;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Unit tests for AuthController
 * Tests AC 2.1 (Successful Login) and AC 2.2 (Invalid Credentials)
 */
@WebMvcTest(AuthController.class)
class AuthControllerTest {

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
     * AC 2.1: Positive - Successful Login & Token Generation
     * Given: A user submits valid email and password
     * When: The service authenticates the user
     * Then: Service returns 200 OK with JWT token and user details
     */
    @Test
    void testLogin_Success() throws Exception {
        // Arrange
        AuthRequestDTO request = new AuthRequestDTO();
        request.setUsername("instructor@eduveda.com");
        request.setPassword("Instructor@123");

        // Create mock Role
        Role instructorRole = new Role();
        instructorRole.setId(2L);
        instructorRole.setName(RoleType.ROLE_INSTRUCTOR);
        instructorRole.setDescription("Instructor role");

        // Create mock User
        User mockUser = new User();
        mockUser.setId(1L);
        mockUser.setUsername("instructor");
        mockUser.setEmail("instructor@eduveda.com");
        mockUser.setPassword("$2a$10$hashedPassword");
        mockUser.setName("John Doe");
        mockUser.setUserRole(instructorRole);

        // Create CustomUserDetails from User
        CustomUserDetails userDetails = new CustomUserDetails(mockUser);

        String mockToken = "eyJhbGciOiJIUzUxMiJ9.mocktoken";

        // Mock authentication
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(null); // Successful authentication
        when(userDetailsService.loadUserByUsername("instructor@eduveda.com"))
                .thenReturn(userDetails);
        when(jwtUtil.generateToken(userDetails)).thenReturn(mockToken);

        // Act & Assert
        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.jwt").value(mockToken))
                .andExpect(jsonPath("$.userId").value("instructor"))
                .andExpect(jsonPath("$.name").value("John Doe"))
                .andExpect(jsonPath("$.role").value("Instructor"))
                .andExpect(jsonPath("$.email").value("instructor@eduveda.com"));
    }

    /**
     * AC 2.2: Negative - Invalid Credentials
     * Given: A user submits incorrect email or password
     * When: Authentication provider attempts to verify
     * Then: Service returns 401 Unauthorized with error message
     */
    @Test
    void testLogin_InvalidCredentials() throws Exception {
        // Arrange
        AuthRequestDTO request = new AuthRequestDTO();
        request.setUsername("wrong@example.com");
        request.setPassword("wrongpass");

        // Mock authentication failure
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Invalid credentials"));

        // Act & Assert
        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password"));
    }

    /**
     * AC 3.1: Positive - Token Content Verification
     * This is indirectly tested through successful login
     * JWT structure is validated in JwtUtilTest
     */
}
