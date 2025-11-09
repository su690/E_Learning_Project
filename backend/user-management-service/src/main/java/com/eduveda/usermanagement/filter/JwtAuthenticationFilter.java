package com.eduveda.usermanagement.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.eduveda.usermanagement.service.impl.CustomUserDetailsService;
import com.eduveda.usermanagement.util.JwtUtil;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * JWT Authentication Filter
 * Intercepts all incoming requests and validates JWT tokens
 * Runs before Spring Security's authentication filter
 */
@Component
@Slf4j
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final CustomUserDetailsService userDetailsService;

    // Define all paths that should NOT be filtered (i.e., public paths)
    private static final String BASE_API_PATH = "/api/v1";
    private static final List<String> SKIPPED_PATHS = List.of(
            BASE_API_PATH + "/auth/login",
            BASE_API_PATH + "/users", // User registration/signup
            "/actuator",
            "/v3/api-docs",
            "/swagger-ui");

    /**
     * Determine if this filter should be skipped for the current request
     * Skips public endpoints like login, registration, swagger, and actuator
     */
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {
        String path = request.getRequestURI();
        String method = request.getMethod();

        // Allow POST requests to login and user registration endpoints
        if (HttpMethod.POST.name().equals(method)) {
            if (path.startsWith(BASE_API_PATH + "/auth/login") ||
                    path.equals(BASE_API_PATH + "/users")) {
                log.debug("Skipping JWT filter for public POST endpoint: {}", path);
                return true;
            }
        }

        // Allow all requests to actuator, swagger, and API docs
        boolean shouldSkip = SKIPPED_PATHS.stream().anyMatch(path::startsWith);
        if (shouldSkip) {
            log.debug("Skipping JWT filter for public path: {}", path);
        }
        return shouldSkip;
    }

    /**
     * Main filter logic to validate JWT tokens
     * Extracts token from Authorization header, validates it, and sets
     * authentication context
     */
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");
        String token = null;
        String username = null;

        // Extract JWT token from Authorization header
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
            try {
                username = jwtUtil.extractUsername(token);
                log.debug("Extracted username from token: {}", username);
            } catch (Exception e) {
                log.error("Error extracting username from token: {}", e.getMessage());
            }
        } else {
            log.debug("No Authorization header or invalid format for request: {}", request.getRequestURI());
        }

        // Validate token and set authentication in SecurityContext
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);

            if (jwtUtil.validateToken(token, userDetails)) {
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(userDetails,
                        null, userDetails.getAuthorities());
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
                log.debug("Authenticated user: {} for request: {}", username, request.getRequestURI());
            } else {
                log.warn("Invalid JWT token for user: {}", username);
            }
        }

        // Continue with the filter chain
        filterChain.doFilter(request, response);
    }
}
