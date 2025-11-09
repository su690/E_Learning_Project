package com.eduveda.coursemanagement.controller;

import com.eduveda.coursemanagement.entity.User;
import com.eduveda.coursemanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginRequest) {
        String username = loginRequest.get("username");
        String password = loginRequest.get("password");

        if (username == null || password == null) {
            return ResponseEntity.badRequest().body("Username and password are required");
        }

        // Hardcoded login for testing
        if ("adminins@gmail.com".equals(username) && "admin@12345".equals(password)) {
            Map<String, Object> userData = new HashMap<>();
            userData.put("id", 1);
            userData.put("email", "adminins@gmail.com");
            userData.put("name", "Admin Instructor");
            userData.put("role", "Instructor");
            return ResponseEntity.ok(userData);
        } else if ("adminstu@gmail.com".equals(username) && "admin@12345".equals(password)) {
            Map<String, Object> userData = new HashMap<>();
            userData.put("id", 2);
            userData.put("email", "adminstu@gmail.com");
            userData.put("name", "Admin Student");
            userData.put("role", "Student");
            return ResponseEntity.ok(userData);
        }

        // Optional: Check database for other users
        Optional<User> user = userRepository.findByEmail(username);
        if (user.isPresent() && user.get().getPassword().equals(password)) {
            Map<String, Object> userData = new HashMap<>();
            userData.put("id", user.get().getId());
            userData.put("email", user.get().getEmail());
            userData.put("name", user.get().getName());
            userData.put("role", user.get().getRole());
            return ResponseEntity.ok(userData);
        }

        return ResponseEntity.status(401).body("Invalid email or password");
    }
}

