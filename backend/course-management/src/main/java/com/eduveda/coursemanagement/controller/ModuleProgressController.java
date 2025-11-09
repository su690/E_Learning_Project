package com.eduveda.coursemanagement.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/module_progress")
@CrossOrigin(origins = "*")
public class ModuleProgressController {

    // Placeholder for progress tracking
    // In a real implementation, this would query a progress table or calculate from enrollments/resources
    @GetMapping
    public ResponseEntity<Map<String, Object>> getModuleProgress(@RequestParam Long user_id, @RequestParam Long course_id) {
        // Mock progress: assume 50% for demonstration
        Map<String, Object> response = new HashMap<>();
        response.put("progress", 50.0); // Example progress percentage
        return ResponseEntity.ok(response);
    }
}

