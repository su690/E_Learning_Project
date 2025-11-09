package com.eduveda.usermanagement.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.eduveda.usermanagement.dto.CustomUserDetails;
import com.eduveda.usermanagement.entity.User;
import com.eduveda.usermanagement.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/**
 * Custom UserDetailsService implementation for Spring Security
 * Loads user details from database for authentication
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    /**
     * Load user by username for authentication
     * Called by Spring Security's DaoAuthenticationProvider
     * 
     * @param username Username or email to search for
     * @return CustomUserDetails containing user information and authorities
     * @throws UsernameNotFoundException if user not found
     */
    @Override
    public CustomUserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        // Find user by username in database
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> {
                    log.error("User not found: {}", username);
                    return new UsernameNotFoundException("User not found: " + username);
                });

        log.info("User found: {}, role: {}", user.getUsername(), user.getUserRole().getName());

        // Log role for debugging
        log.debug("User {} has role: {}", user.getUsername(), user.getUserRole().getName());

        // Return CustomUserDetails which implements UserDetails interface
        // DaoAuthenticationProvider.additionalAuthenticationChecks requires password
        // for validation
        return new CustomUserDetails(user);
    }
}
