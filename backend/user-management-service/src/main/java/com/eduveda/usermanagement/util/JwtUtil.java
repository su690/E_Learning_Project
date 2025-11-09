package com.eduveda.usermanagement.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import com.eduveda.usermanagement.dto.CustomUserDetails;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * JWT Utility class for token generation and validation
 * Handles JWT token creation, parsing, and validation for user authentication
 */
@Component
@Slf4j
public class JwtUtil {

    @Value("${eduveda.jwt.secret}")
    private String secret;

    @Value("${eduveda.jwt.expiration:3600000}") // Default: 1 hour (3600000 ms)
    private Long expiration;

    /**
     * Generate a SecretKey from the secret string for HMAC-SHA signing
     *
     * @return SecretKey for JWT signing
     */
    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }

    /**
     * Extract username from JWT token
     *
     * @param token JWT token string
     * @return Username (subject) from token
     */
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    /**
     * Extract expiration date from JWT token
     *
     * @param token JWT token string
     * @return Expiration date from token
     */
    public Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    /**
     * Extract a specific claim from JWT token
     *
     * @param token          JWT token string
     * @param claimsResolver Function to extract specific claim
     * @return Extracted claim value
     */
    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    /**
     * Extract all claims from JWT token
     *
     * @param token JWT token string
     * @return All claims from token payload
     */
    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    /**
     * Check if JWT token is expired
     *
     * @param token JWT token string
     * @return true if token is expired, false otherwise
     */
    private Boolean isTokenExpired(String token) {
        boolean expired = extractExpiration(token).before(new Date());
        log.debug("Token expiration check: {}", expired);
        return expired;
    }

    /**
     * Generate JWT token for authenticated user
     *
     * @param userDetails CustomUserDetails containing user information
     * @return Generated JWT token string
     */
    public String generateToken(CustomUserDetails userDetails) {
        Map<String, Object> claims = new HashMap<>();
        return createToken(claims, userDetails);
    }

    /**
     * Create JWT token with claims and user details
     *
     * @param claims      Additional claims to include in token
     * @param userDetails User details for token subject
     * @return JWT token string
     */
    private String createToken(Map<String, Object> claims, CustomUserDetails userDetails) {
        // Add roles to claims
        claims.put("roles", extractAndConcatenateRoles(userDetails));
        claims.put("email", userDetails.getEmail());
        claims.put("name", userDetails.getName()); // Changed from firstName to name

        return Jwts.builder()
                .claims(claims)
                .subject(userDetails.getUsername())
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .issuer("eduveda-lms")
                .audience().add("EduVeda").and()
                .signWith(getSigningKey())
                .compact();
    }

    /**
     * Validate JWT token against user details
     * Checks if token username matches and token is not expired
     *
     * @param token       JWT token string
     * @param userDetails User details to validate against
     * @return true if token is valid, false otherwise
     */
    public Boolean validateToken(String token, UserDetails userDetails) {
        try {
            final String username = extractUsername(token);
            boolean isValid = username.equals(userDetails.getUsername()) && !isTokenExpired(token);

            if (isValid) {
                log.debug("Token validated successfully for user: {}", username);
            } else {
                log.warn("Token validation failed for user: {}", username);
            }

            return isValid;
        } catch (Exception e) {
            log.error("Exception in validateToken: {}", e.getMessage(), e);
            return false;
        }
    }

    /**
     * Extract and concatenate user roles into comma-separated string
     *
     * @param userDetails CustomUserDetails containing authorities
     * @return Comma-separated roles string (e.g., "ROLE_STUDENT,ROLE_INSTRUCTOR")
     */
    public String extractAndConcatenateRoles(CustomUserDetails userDetails) {
        Set<? extends GrantedAuthority> authorities = (Set<? extends GrantedAuthority>) userDetails.getAuthorities();

        if (authorities == null || authorities.isEmpty()) {
            log.warn("No roles found for user: {}", userDetails.getUsername());
            return "";
        }

        String rolesString = authorities.stream()
                .map(GrantedAuthority::getAuthority) // Extract role name (e.g., "ROLE_ADMIN")
                .collect(Collectors.joining(","));

        log.debug("Extracted roles for user {}: {}", userDetails.getUsername(), rolesString);
        return rolesString;
    }
}
