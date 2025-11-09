/**
 * User Management API Service
 * Handles all API calls for authentication and user management
 * Integrates with backend JWT-based User Management Service
 */

import axios from 'axios';

const API_BASE = '/api/v1';

/**
 * Configure axios defaults
 */
axios.defaults.withCredentials = true;

/**
 * Request interceptor to add JWT token to headers
 */
axios.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const token = user && user.jwt;
    const url = config.url || '';
    // Do not add Authorization header for auth or registration endpoints
    const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/logout') || (config.method === 'post' && url.includes('/users'));
    if (token && !isAuthEndpoint) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor to handle errors globally
 */
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('currentUser');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/**
 * Authentication Service
 */
export const authService = {
  /**
   * User login
   * @param {string} username - Email or username
   * @param {string} password - User password
   * @returns {Promise} Login response with JWT token
   */
  login: async (username, password) => {
    try {
      const response = await axios.post(`${API_BASE}/auth/login`, {
        username,
        password
      });
      
      // Backend returns: { jwt, userId, name, role, email }
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
        error: error.response?.data
      };
    }
  },

  /**
   * User logout
   * @returns {Promise} Logout response
   */
  logout: async () => {
    try {
      const response = await axios.post(`${API_BASE}/auth/logout`);
      localStorage.removeItem('currentUser');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      // Even if logout fails, clear local storage
      localStorage.removeItem('currentUser');
      return {
        success: false,
        message: error.response?.data?.message || 'Logout failed'
      };
    }
  }
};

/**
 * User Management Service
 */
export const userService = {
  /**
   * Register new user (Signup)
   * @param {Object} userData - User registration data
   * @param {string} userData.username - Username (typically email)
   * @param {string} userData.password - Password
   * @param {string} userData.email - Email address
   * @param {string} userData.name - Full name
   * @param {string} userData.role - Role (Student or Instructor)
   * @returns {Promise} Registration response
   */
  register: async (userData) => {
    try {
      const response = await axios.post(`${API_BASE}/users`, {
        username: userData.username || userData.email,
        password: userData.password,
        email: userData.email,
        name: userData.name,
        role: userData.role
      });
      
      // Backend returns: { id, username, email, name, role, userMessage }
      return {
        success: true,
        data: response.data,
        message: response.data.userMessage || 'Registration successful'
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
        error: error.response?.data
      };
    }
  },

  /**
   * Get user by ID
   * @param {number} id - User ID
   * @returns {Promise} User data
   */
  getUserById: async (id) => {
    try {
      const response = await axios.get(`${API_BASE}/users/${id}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch user',
        error: error.response?.data
      };
    }
  },

  /**
   * Get all users (Admin only)
   * @param {string} role - Optional role filter (Student, Instructor, Admin)
   * @returns {Promise} List of users
   */
  getAllUsers: async (role = null) => {
    try {
      const url = role 
        ? `${API_BASE}/users?role=${role}` 
        : `${API_BASE}/users`;
      
      const response = await axios.get(url);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch users',
        error: error.response?.data
      };
    }
  },

  /**
   * Update user profile
   * @param {number} id - User ID
   * @param {Object} userData - Updated user data
   * @param {string} userData.name - Full name
   * @param {string} userData.email - Email address
   * @returns {Promise} Updated user data
   */
  updateUser: async (id, userData) => {
    try {
      const response = await axios.put(`${API_BASE}/users/${id}`, {
        name: userData.name,
        email: userData.email
      });
      
      return {
        success: true,
        data: response.data,
        message: 'Profile updated successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update profile',
        error: error.response?.data
      };
    }
  },

  /**
   * Delete user (Admin only)
   * @param {number} id - User ID to delete
   * @returns {Promise} Deletion response
   */
  deleteUser: async (id) => {
    try {
      await axios.delete(`${API_BASE}/users/${id}`);
      return {
        success: true,
        message: 'User deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete user',
        error: error.response?.data
      };
    }
  },

  /**
   * Check if user exists (by email)
   * This is a helper function for frontend validation
   * @param {string} email - Email to check
   * @returns {Promise} Boolean indicating if user exists
   */
  checkUserExists: async (email) => {
    try {
      const response = await userService.getAllUsers();
      if (response.success) {
        const users = response.data;
        const userArray = Array.isArray(users) ? users : (users.users || []);
        const exists = userArray.some(
          u => u.email && u.email.toLowerCase() === email.toLowerCase()
        );
        return { success: true, data: { exists } };
      }
      return { success: false, data: { exists: false } };
    } catch {
      return { success: false, data: { exists: false } };
    }
  }
};

/**
 * Helper function to handle API errors consistently
 * @param {Error} error - Axios error object
 * @returns {Object} Formatted error response
 */
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error
    const status = error.response.status;
    const data = error.response.data;
    
    return {
      status,
      message: data?.message || getDefaultErrorMessage(status),
      details: data,
      isServerError: true
    };
  } else if (error.request) {
    // Request made but no response
    return {
      status: 0,
      message: 'Network error: Unable to reach server',
      isNetworkError: true
    };
  } else {
    // Error in request configuration
    return {
      status: 0,
      message: error.message || 'An unexpected error occurred',
      isConfigError: true
    };
  }
};

/**
 * Get default error message based on HTTP status code
 * @param {number} status - HTTP status code
 * @returns {string} Error message
 */
const getDefaultErrorMessage = (status) => {
  const messages = {
    400: 'Invalid request data',
    401: 'Authentication required',
    403: 'Access denied',
    404: 'Resource not found',
    409: 'Resource already exists',
    500: 'Server error occurred',
    503: 'Service temporarily unavailable'
  };
  
  return messages[status] || `Request failed with status ${status}`;
};

/**
 * Validate JWT token format
 * @param {string} token - JWT token
 * @returns {boolean} True if valid format
 */
export const isValidJWT = (token) => {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  return parts.length === 3;
};

/**
 * Get current user from localStorage
 * @returns {Object|null} Current user object or null
 */
export const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error('Error parsing current user:', error);
    return null;
  }
};

/**
 * Check if user is authenticated
 * @returns {boolean} True if user is logged in with valid JWT
 */
export const isAuthenticated = () => {
  const user = getCurrentUser();
  return user && user.jwt && isValidJWT(user.jwt);
};

/**
 * Check if user has specific role
 * @param {string} role - Role to check (Student, Instructor, Admin)
 * @returns {boolean} True if user has the role
 */
export const hasRole = (role) => {
  const user = getCurrentUser();
  return user && user.role === role;
};

/**
 * Check if user is admin
 * @returns {boolean} True if user is admin
 */
export const isAdmin = () => hasRole('Admin');

/**
 * Check if user is instructor
 * @returns {boolean} True if user is instructor
 */
export const isInstructor = () => hasRole('Instructor');

/**
 * Check if user is student
 * @returns {boolean} True if user is student
 */
export const isStudent = () => hasRole('Student');

// Export all services and utilities
export default {
  authService,
  userService,
  handleApiError,
  isValidJWT,
  getCurrentUser,
  isAuthenticated,
  hasRole,
  isAdmin,
  isInstructor,
  isStudent
};
