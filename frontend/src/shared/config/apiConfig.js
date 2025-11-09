/**
 * API Configuration
 * Single source of truth for API endpoints and configuration
 */

/**
 * Base API URL for all backend requests
 * @constant {string}
 */
export const API_BASE = "/api/v1";

/**
 * Centralized API endpoint definitions
 * Use these constants instead of hardcoding URLs
 * 
 * @example
 * import { API_ENDPOINTS } from '@/shared/config/apiConfig';
 * axios.get(API_ENDPOINTS.COURSES);
 */
export const API_ENDPOINTS = {
  // Authentication
  AUTH_LOGIN: `${API_BASE}/auth/login`,
  AUTH_LOGOUT: `${API_BASE}/auth/logout`,
  
  // User Management
  USERS: `${API_BASE}/users`,
  USER_BY_ID: (id) => `${API_BASE}/users/${id}`,
  PROFILE: `${API_BASE}/profile`,
  
  // Course Management
  COURSES: `${API_BASE}/courses`,
  COURSE_BY_ID: (id) => `${API_BASE}/courses/${id}`,
  RESOURCES: `${API_BASE}/resources`,
  RESOURCE_BY_ID: (id) => `${API_BASE}/resources/${id}`,
  
  // Enrollment Management
  ENROLLMENTS: `${API_BASE}/enrollments`,
  ENROLLMENT_BY_ID: (id) => `${API_BASE}/enrollments/${id}`,
  MODULE_PROGRESS: `${API_BASE}/module_progress`,
  
  // Assessment & Evaluation
  ASSESSMENTS: `${API_BASE}/assessments`,
  ASSESSMENT_BY_ID: (id) => `${API_BASE}/assessments/${id}`,
  SUBMISSIONS: `${API_BASE}/submissions`,
  SUBMISSION_BY_ID: (id) => `${API_BASE}/submissions/${id}`,
  
  // Notifications & Alerts
  NOTIFICATIONS: `${API_BASE}/notifications`,
  NOTIFICATION_BY_ID: (id) => `${API_BASE}/notifications/${id}`,
  ANNOUNCEMENTS: `${API_BASE}/announcements`,
  ANNOUNCEMENT_BY_ID: (id) => `${API_BASE}/announcements/${id}`,
};

/**
 * API request configuration defaults
 */
export const API_CONFIG = {
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
};

/**
 * HTTP status codes for common responses
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};
