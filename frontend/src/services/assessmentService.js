/**
 * Assessment & Evaluation Service API Integration
 * 
 * This service provides methods to interact with the Assessment & Evaluation Service backend.
 * Base URL: /api/v1
 * 
 * All endpoints require authentication via headers:
 * - X-User-Id: Current user's ID
 * - X-User-Role: User's role (STUDENT or INSTRUCTOR)
 */

import axios from 'axios';

const API_BASE = '/api/v1';

/**
 * Get current user info from context/localStorage
 * This should be replaced with actual auth context
 */
const getUserHeaders = (userId, userRole) => {
  return {
    'X-User-Id': userId || localStorage.getItem('userId') || '1',
    'X-User-Role': userRole || localStorage.getItem('userRole') || 'STUDENT',
    'Content-Type': 'application/json'
  };
};

// ============================================================================
// ASSESSMENT MANAGEMENT
// ============================================================================

/**
 * Create a new assessment
 * POST /api/v1/assessments
 * 
 * @param {Object} assessmentData - Assessment data
 * @param {number} assessmentData.courseId - Course ID
 * @param {string} assessmentData.title - Assessment title
 * @param {string} assessmentData.description - Description
 * @param {string} assessmentData.assessmentType - QUIZ, EXAM, or ASSIGNMENT
 * @param {number} assessmentData.totalMarks - Total marks
 * @param {number} assessmentData.passingMarks - Passing marks
 * @param {number} assessmentData.duration - Duration in minutes
 * @param {string} assessmentData.startDate - Start date (ISO format)
 * @param {string} assessmentData.endDate - End date (ISO format)
 * @param {number} instructorId - Instructor user ID
 * @returns {Promise} Assessment response
 */
export const createAssessment = async (assessmentData, instructorId) => {
  try {
    const response = await axios.post(
      `${API_BASE}/assessments`,
      assessmentData,
      { headers: getUserHeaders(instructorId, 'INSTRUCTOR') }
    );
    return response.data;
  } catch (error) {
    console.error('Error creating assessment:', error);
    throw error;
  }
};

/**
 * Get assessment by ID
 * GET /api/v1/assessments/{id}
 */
export const getAssessment = async (assessmentId, userId, userRole) => {
  try {
    const response = await axios.get(
      `${API_BASE}/assessments/${assessmentId}`,
      { headers: getUserHeaders(userId, userRole) }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching assessment:', error);
    throw error;
  }
};

/**
 * Get assessments by course
 * GET /api/v1/assessments/course/{courseId}
 */
export const getAssessmentsByCourse = async (courseId, userId, userRole) => {
  try {
    const response = await axios.get(
      `${API_BASE}/assessments/course/${courseId}`,
      { headers: getUserHeaders(userId, userRole) }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching course assessments:', error);
    throw error;
  }
};

/**
 * Get assessments by instructor
 * GET /api/v1/assessments/instructor/{instructorId}
 */
export const getAssessmentsByInstructor = async (instructorId) => {
  try {
    const response = await axios.get(
      `${API_BASE}/assessments/instructor/${instructorId}`,
      { headers: getUserHeaders(instructorId, 'INSTRUCTOR') }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching instructor assessments:', error);
    throw error;
  }
};

/**
 * Update assessment
 * PUT /api/v1/assessments/{id}
 */
export const updateAssessment = async (assessmentId, assessmentData, instructorId) => {
  try {
    const response = await axios.put(
      `${API_BASE}/assessments/${assessmentId}`,
      assessmentData,
      { headers: getUserHeaders(instructorId, 'INSTRUCTOR') }
    );
    return response.data;
  } catch (error) {
    console.error('Error updating assessment:', error);
    throw error;
  }
};

/**
 * Delete assessment
 * DELETE /api/v1/assessments/{id}
 */
export const deleteAssessment = async (assessmentId, instructorId) => {
  try {
    await axios.delete(
      `${API_BASE}/assessments/${assessmentId}`,
      { headers: getUserHeaders(instructorId, 'INSTRUCTOR') }
    );
    return true;
  } catch (error) {
    console.error('Error deleting assessment:', error);
    throw error;
  }
};

/**
 * Publish assessment
 * PUT /api/v1/assessments/{id}/publish
 */
export const publishAssessment = async (assessmentId, instructorId) => {
  try {
    const response = await axios.put(
      `${API_BASE}/assessments/${assessmentId}/publish`,
      {},
      { headers: getUserHeaders(instructorId, 'INSTRUCTOR') }
    );
    return response.data;
  } catch (error) {
    console.error('Error publishing assessment:', error);
    throw error;
  }
};

// ============================================================================
// QUESTION MANAGEMENT
// ============================================================================

/**
 * Add question to assessment
 * POST /api/v1/assessments/{assessmentId}/questions
 * 
 * @param {number} assessmentId - Assessment ID
 * @param {Object} questionData - Question data
 * @param {string} questionData.questionText - Question text
 * @param {string} questionData.questionType - MULTIPLE_CHOICE, TRUE_FALSE, SHORT_ANSWER, ESSAY
 * @param {number} questionData.marks - Marks for this question
 * @param {Array} questionData.options - Array of option objects [{optionText, isCorrect}, ...]
 * @param {number} instructorId - Instructor ID
 */
export const addQuestion = async (assessmentId, questionData, instructorId) => {
  try {
    const response = await axios.post(
      `${API_BASE}/assessments/${assessmentId}/questions`,
      questionData,
      { headers: getUserHeaders(instructorId, 'INSTRUCTOR') }
    );
    return response.data;
  } catch (error) {
    console.error('Error adding question:', error);
    throw error;
  }
};

/**
 * Get questions for assessment
 * GET /api/v1/assessments/{assessmentId}/questions
 */
export const getQuestions = async (assessmentId, userId, userRole) => {
  try {
    const response = await axios.get(
      `${API_BASE}/assessments/${assessmentId}/questions`,
      { headers: getUserHeaders(userId, userRole) }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching questions:', error);
    throw error;
  }
};

/**
 * Get single question
 * GET /api/v1/questions/{id}
 */
export const getQuestion = async (questionId, userId, userRole) => {
  try {
    const response = await axios.get(
      `${API_BASE}/questions/${questionId}`,
      { headers: getUserHeaders(userId, userRole) }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching question:', error);
    throw error;
  }
};

/**
 * Update question
 * PUT /api/v1/questions/{id}
 */
export const updateQuestion = async (questionId, questionData, instructorId) => {
  try {
    const response = await axios.put(
      `${API_BASE}/questions/${questionId}`,
      questionData,
      { headers: getUserHeaders(instructorId, 'INSTRUCTOR') }
    );
    return response.data;
  } catch (error) {
    console.error('Error updating question:', error);
    throw error;
  }
};

/**
 * Delete question
 * DELETE /api/v1/questions/{id}
 */
export const deleteQuestion = async (questionId, instructorId) => {
  try {
    await axios.delete(
      `${API_BASE}/questions/${questionId}`,
      { headers: getUserHeaders(instructorId, 'INSTRUCTOR') }
    );
    return true;
  } catch (error) {
    console.error('Error deleting question:', error);
    throw error;
  }
};

// ============================================================================
// SUBMISSION MANAGEMENT (3-Step Process)
// ============================================================================

/**
 * Step 1: Start a new submission
 * POST /api/v1/assessments/{assessmentId}/submissions/start
 */
export const startSubmission = async (assessmentId, studentId) => {
  try {
    const response = await axios.post(
      `${API_BASE}/assessments/${assessmentId}/submissions/start`,
      { studentId },
      { headers: getUserHeaders(studentId, 'STUDENT') }
    );
    return response.data;
  } catch (error) {
    console.error('Error starting submission:', error);
    throw error;
  }
};

/**
 * Step 2: Submit an answer (can be called multiple times)
 * POST /api/v1/submissions/{submissionId}/answers
 * 
 * @param {number} submissionId - Submission ID
 * @param {Object} answerData - Answer data
 * @param {number} answerData.questionId - Question ID
 * @param {number} answerData.selectedOptionId - Selected option ID (for MCQ)
 * @param {string} answerData.answerText - Text answer (for essay/short answer)
 */
export const submitAnswer = async (submissionId, answerData, studentId) => {
  try {
    const response = await axios.post(
      `${API_BASE}/submissions/${submissionId}/answers`,
      answerData,
      { headers: getUserHeaders(studentId, 'STUDENT') }
    );
    return response.data;
  } catch (error) {
    console.error('Error submitting answer:', error);
    throw error;
  }
};

/**
 * Step 3: Finalize submission
 * POST /api/v1/submissions/{submissionId}/submit
 */
export const finalizeSubmission = async (submissionId, studentId) => {
  try {
    const response = await axios.post(
      `${API_BASE}/submissions/${submissionId}/submit`,
      {},
      { headers: getUserHeaders(studentId, 'STUDENT') }
    );
    return response.data;
  } catch (error) {
    console.error('Error finalizing submission:', error);
    throw error;
  }
};

/**
 * Get single submission
 * GET /api/v1/submissions/{submissionId}
 */
export const getSubmission = async (submissionId, userId, userRole) => {
  try {
    const response = await axios.get(
      `${API_BASE}/submissions/${submissionId}`,
      { headers: getUserHeaders(userId, userRole) }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching submission:', error);
    throw error;
  }
};

/**
 * Get all submissions for an assessment
 * GET /api/v1/assessments/{assessmentId}/submissions
 */
export const getAssessmentSubmissions = async (assessmentId, userId, userRole) => {
  try {
    const response = await axios.get(
      `${API_BASE}/assessments/${assessmentId}/submissions`,
      { headers: getUserHeaders(userId, userRole) }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching assessment submissions:', error);
    throw error;
  }
};

/**
 * Get all submissions for a student
 * GET /api/v1/students/{studentId}/submissions
 */
export const getStudentSubmissions = async (studentId) => {
  try {
    const response = await axios.get(
      `${API_BASE}/students/${studentId}/submissions`,
      { headers: getUserHeaders(studentId, 'STUDENT') }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching student submissions:', error);
    throw error;
  }
};

// ============================================================================
// GRADING
// ============================================================================

/**
 * Get pending submissions for an assessment
 * GET /api/v1/assessments/{assessmentId}/submissions/pending
 */
export const getPendingSubmissions = async (assessmentId, instructorId) => {
  try {
    const response = await axios.get(
      `${API_BASE}/assessments/${assessmentId}/submissions/pending`,
      { headers: getUserHeaders(instructorId, 'INSTRUCTOR') }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching pending submissions:', error);
    throw error;
  }
};

/**
 * Grade a submission
 * POST /api/v1/submissions/{submissionId}/grade
 * 
 * @param {number} submissionId - Submission ID
 * @param {Object} gradeData - Grade data
 * @param {number} gradeData.score - Score awarded
 * @param {string} gradeData.feedback - Feedback text
 * @param {number} gradeData.gradedBy - Instructor ID
 */
export const gradeSubmission = async (submissionId, gradeData, instructorId) => {
  try {
    const response = await axios.post(
      `${API_BASE}/submissions/${submissionId}/grade`,
      gradeData,
      { headers: getUserHeaders(instructorId, 'INSTRUCTOR') }
    );
    return response.data;
  } catch (error) {
    console.error('Error grading submission:', error);
    throw error;
  }
};

/**
 * Publish grades for a submission
 * POST /api/v1/submissions/{submissionId}/publish-grades
 */
export const publishGrades = async (submissionId, instructorId) => {
  try {
    const response = await axios.post(
      `${API_BASE}/submissions/${submissionId}/publish-grades`,
      {},
      { headers: getUserHeaders(instructorId, 'INSTRUCTOR') }
    );
    return response.data;
  } catch (error) {
    console.error('Error publishing grades:', error);
    throw error;
  }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Helper: Complete submission workflow (all answers at once)
 * This is a convenience method that handles the 3-step process
 */
export const submitAssessmentComplete = async (assessmentId, studentId, answers) => {
  try {
    // Step 1: Start submission
    const submission = await startSubmission(assessmentId, studentId);
    const submissionId = submission.submissionId;

    // Step 2: Submit all answers
    for (const answer of answers) {
      await submitAnswer(submissionId, answer, studentId);
    }

    // Step 3: Finalize
    const finalSubmission = await finalizeSubmission(submissionId, studentId);
    
    return finalSubmission;
  } catch (error) {
    console.error('Error in complete submission workflow:', error);
    throw error;
  }
};

/**
 * Helper: Create assessment with questions
 * Creates assessment and adds all questions
 */
export const createAssessmentWithQuestions = async (assessmentData, questions, instructorId) => {
  try {
    // Create assessment first
    const assessment = await createAssessment(assessmentData, instructorId);
    
    // Add all questions
    const questionResponses = [];
    for (const question of questions) {
      const questionResponse = await addQuestion(assessment.assessmentId, question, instructorId);
      questionResponses.push(questionResponse);
    }
    
    return {
      assessment,
      questions: questionResponses
    };
  } catch (error) {
    console.error('Error creating assessment with questions:', error);
    throw error;
  }
};

// Export all functions as default object as well
export default {
  // Assessment Management
  createAssessment,
  getAssessment,
  getAssessmentsByCourse,
  getAssessmentsByInstructor,
  updateAssessment,
  deleteAssessment,
  publishAssessment,
  
  // Question Management
  addQuestion,
  getQuestions,
  getQuestion,
  updateQuestion,
  deleteQuestion,
  
  // Submission Management
  startSubmission,
  submitAnswer,
  finalizeSubmission,
  getSubmission,
  getAssessmentSubmissions,
  getStudentSubmissions,
  
  // Grading
  getPendingSubmissions,
  gradeSubmission,
  publishGrades,
  
  // Helpers
  submitAssessmentComplete,
  createAssessmentWithQuestions
};
