package com.eduveda.coursemanagement.controller;

import com.eduveda.coursemanagement.entity.Course;
import com.eduveda.coursemanagement.service.CourseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/courses")
@CrossOrigin(origins = "*")
public class CourseController {

    @Autowired
    private CourseService courseService;

    @GetMapping
    public ResponseEntity<List<Course>> getAllCourses(@RequestParam(required = false) Long instructorId) {
        List<Course> courses;
        if (instructorId != null) {
            courses = courseService.getCoursesByInstructorId(instructorId);
        } else {
            courses = courseService.getAllCourses();
        }
        return ResponseEntity.ok(courses);
    }

    @GetMapping("/instructor/{instructorId}")
    public ResponseEntity<List<Course>> getCoursesByInstructor(@PathVariable Long instructorId) {
        List<Course> courses = courseService.getCoursesByInstructorId(instructorId);
        return ResponseEntity.ok(courses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Course> getCourseById(@PathVariable Long id) {
        Optional<Course> course = courseService.getCourseById(id);
        return course.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createCourse(@RequestBody Course course) {
        try {
            // Basic validation to provide clearer 400 responses for malformed payloads
            if (course == null) {
                return ResponseEntity.badRequest().body("Request body is missing or malformed");
            }
            StringBuilder missing = new StringBuilder();
            if (course.getTitle() == null || course.getTitle().trim().isEmpty()) missing.append("title, ");
            if (course.getDescription() == null || course.getDescription().trim().isEmpty()) missing.append("description, ");
            if (course.getPrice() == null || course.getPrice().trim().isEmpty()) missing.append("price, ");
            if (course.getImage() == null || course.getImage().trim().isEmpty()) missing.append("image, ");
            if (course.getInstructorId() == null) missing.append("instructorId, ");

            if (missing.length() > 0) {
                String fields = missing.toString();
                if (fields.endsWith(", ")) fields = fields.substring(0, fields.length() - 2);
                return ResponseEntity.badRequest().body("Missing required fields: " + fields);
            }

            // Save
            Course createdCourse = courseService.createCourse(course);
            return ResponseEntity.ok(createdCourse);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Internal error: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCourse(@PathVariable Long id, @RequestBody Course courseDetails, @RequestHeader("X-User-Id") Long userId) {
        Optional<Course> optionalCourse = courseService.getCourseById(id);
        if (optionalCourse.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Course course = optionalCourse.get();
        if (!course.getInstructorId().equals(userId)) {
            return ResponseEntity.status(403).body("Forbidden: Only the course creator can edit this course");
        }
        Course updatedCourse = courseService.updateCourse(id, courseDetails);
        if (updatedCourse != null) {
            return ResponseEntity.ok(updatedCourse);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCourse(@PathVariable Long id, @RequestHeader("X-User-Id") Long userId) {
        Optional<Course> optionalCourse = courseService.getCourseById(id);
        if (optionalCourse.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Course course = optionalCourse.get();
        if (!course.getInstructorId().equals(userId)) {
            return ResponseEntity.status(403).body("Forbidden: Only the course creator can delete this course");
        }
        courseService.deleteCourse(id);
        return ResponseEntity.noContent().build();
    }
}

