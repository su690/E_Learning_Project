package com.eduveda.coursemanagement.service;

import com.eduveda.coursemanagement.entity.Enrollment;
import com.eduveda.coursemanagement.repository.EnrollmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EnrollmentService {

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    public List<Enrollment> getAllEnrollments() {
        return enrollmentRepository.findAll();
    }

    public List<Enrollment> getEnrollmentsByStudentId(Long studentId) {
        return enrollmentRepository.findByStudentId(studentId);
    }

    public Optional<Enrollment> getEnrollmentByStudentAndCourse(Long studentId, Long courseId) {
        return enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId);
    }

    public Enrollment createEnrollment(Enrollment enrollment) {
        // Check if already enrolled
        if (enrollmentRepository.findByStudentIdAndCourseId(enrollment.getStudentId(), enrollment.getCourseId()).isPresent()) {
            throw new RuntimeException("Already enrolled");
        }
        return enrollmentRepository.save(enrollment);
    }

    public void deleteEnrollment(Long id) {
        enrollmentRepository.deleteById(id);
    }
}

