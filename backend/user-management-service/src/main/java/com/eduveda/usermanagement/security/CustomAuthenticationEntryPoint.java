package com.eduveda.usermanagement.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.eduveda.usermanagement.dto.ErrorResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Custom Authentication Entry Point
 * Handles authentication failures by returning a standardized 401 JSON response
 * This is triggered by the ExceptionTranslationFilter when an
 * AuthenticationException occurs
 * (e.g., missing or invalid JWT token)
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class CustomAuthenticationEntryPoint implements AuthenticationEntryPoint {

    // Inject Spring-managed ObjectMapper, which is correctly configured
    // to handle Java 8 date/time types (like LocalDateTime)
    private final ObjectMapper objectMapper;

    /**
     * Called when authentication fails or is missing
     * Returns HTTP 401 with custom JSON error response
     * 
     * @param request       HTTP request that resulted in authentication failure
     * @param response      HTTP response to write error details to
     * @param authException The authentication exception that was thrown
     * @throws IOException if error writing response
     */
    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response,
            AuthenticationException authException) throws IOException {

        // Log the authentication error for monitoring and debugging
        log.error("Authentication failure for request {}: {}",
                request.getRequestURI(), authException.getMessage());

        // Set HTTP 401 Unauthorized status code and JSON content type
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");

        // Create standardized error response with timestamp, status, message, and path
        ErrorResponse error = ErrorResponse.of(
                HttpStatus.UNAUTHORIZED,
                authException.getMessage() != null ? authException.getMessage()
                        : "Unauthorized access - Authentication required",
                request.getRequestURI());

        // Write JSON error response to output stream using Spring's ObjectMapper
        // This ensures proper JSON formatting and LocalDateTime serialization
        response.getWriter().write(objectMapper.writeValueAsString(error));
    }
}
