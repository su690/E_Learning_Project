import React, { useState, useEffect, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { AppContext } from "../../../shared/context/AppContext";
import {
  getAssessment,
  getAssessmentSubmissions,
  gradeSubmission,
  publishGrades,
  getQuestions,
} from "../../../services/assessmentService";

const GradeSubmissions = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const { currentUser, createNotification } = useContext(AppContext);

  const [assessment, setAssessment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [students, setStudents] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, graded, pending
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [grading, setGrading] = useState(false);
  const [score, setScore] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!currentUser || currentUser.role !== "Instructor") {
      toast.error("Only instructors can grade submissions");
      navigate("/");
      return;
    }

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assessmentId, currentUser, navigate]);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch assessment details
      const assessmentData = await getAssessment(
        parseInt(assessmentId),
        currentUser.id,
        currentUser.role
      );

      // Fetch questions for the assessment
      const questionsData = await getQuestions(
        parseInt(assessmentId),
        currentUser.id,
        currentUser.role
      );

      // Combine assessment with questions
      const assessmentWithQuestions = {
        ...assessmentData,
        questions: questionsData || [],
      };
      setAssessment(assessmentWithQuestions);

      // Fetch submissions for this assessment
      const submissionsData = await getAssessmentSubmissions(
        parseInt(assessmentId),
        currentUser.id,
        currentUser.role
      );
      setSubmissions(submissionsData || []);

      // Create a map of students from submissions
      const studentsMap = {};
      (submissionsData || []).forEach((submission) => {
        if (submission.studentName) {
          studentsMap[submission.studentId] = {
            id: submission.studentId,
            name: submission.studentName,
            email: submission.studentEmail || "",
          };
        }
      });
      setStudents(studentsMap);

      setLoading(false);
    } catch (err) {
      console.error("Error fetching data:", err);
      toast.error("Failed to load submissions");
      setLoading(false);
    }
  };

  const filteredSubmissions = submissions.filter((submission) => {
    if (filter === "graded") return submission.status === "GRADED";
    if (filter === "pending") return submission.status === "SUBMITTED";
    return true;
  });

  const handleOpenGrading = (submission) => {
    setSelectedSubmission(submission);
    setScore(submission.score || "");
    setFeedback(submission.feedback || "");
  };

  const handleCloseGrading = () => {
    setSelectedSubmission(null);
    setScore("");
    setFeedback("");
  };

  const handleSubmitGrade = async (e) => {
    e.preventDefault();

    if (!score || score < 0 || score > assessment.totalMarks) {
      toast.error(`Score must be between 0 and ${assessment.totalMarks}`);
      return;
    }

    setGrading(true);

    try {
      // Grade the submission using backend API
      const gradeData = {
        score: parseFloat(score),
        feedback: feedback.trim() || "No feedback provided",
        gradedBy: currentUser.id,
      };

      await gradeSubmission(
        selectedSubmission.submissionId,
        gradeData,
        currentUser.id
      );

      // Publish the grades to make them visible to students
      await publishGrades(selectedSubmission.submissionId, currentUser.id);

      // Refresh submissions list
      const updatedSubmissions = await getAssessmentSubmissions(
        parseInt(assessmentId),
        currentUser.id,
        currentUser.role
      );
      setSubmissions(updatedSubmissions || []);

      // Create notification for the student
      await createNotification(
        selectedSubmission.studentId,
        "assessment",
        "Assessment Graded",
        `Your submission for "${assessment.title}" has been graded. Score: ${score}/${assessment.totalMarks}`,
        assessmentId,
        "assessment"
      );

      toast.success("Grade submitted and published successfully!");
      handleCloseGrading();
    } catch (err) {
      console.error("Error submitting grade:", err);
      toast.error(err.response?.data?.message || "Failed to submit grade");
    } finally {
      setGrading(false);
    }
  };

  const calculateStats = () => {
    const graded = submissions.filter((s) => s.status === "GRADED");
    const pending = submissions.filter((s) => s.status === "SUBMITTED");
    const avgScore =
      graded.length > 0
        ? (
            graded.reduce((sum, s) => sum + (s.score || 0), 0) / graded.length
          ).toFixed(2)
        : 0;

    return {
      total: submissions.length,
      graded: graded.length,
      pending: pending.length,
      avgScore,
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600 text-lg">Assessment not found</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 text-purple-600 hover:text-purple-700 flex items-center gap-2"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back
        </button>
        <h1 className="text-3xl font-bold text-purple-700 mb-2">
          Grade Submissions: {assessment.title}
        </h1>
        <p className="text-gray-600">
          {assessment.type} • Total Marks: {assessment.totalMarks}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm mb-1">Total Submissions</p>
          <p className="text-3xl font-bold text-purple-600">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm mb-1">Graded</p>
          <p className="text-3xl font-bold text-green-600">{stats.graded}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm mb-1">Pending</p>
          <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm mb-1">Average Score</p>
          <p className="text-3xl font-bold text-blue-600">{stats.avgScore}</p>
          <p className="text-xs text-gray-500 mt-1">
            out of {assessment.totalMarks}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex gap-3">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === "all"
                ? "bg-purple-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            All ({submissions.length})
          </button>
          <button
            onClick={() => setFilter("pending")}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === "pending"
                ? "bg-yellow-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Pending ({stats.pending})
          </button>
          <button
            onClick={() => setFilter("graded")}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === "graded"
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Graded ({stats.graded})
          </button>
        </div>
      </div>

      {/* Submissions List */}
      {filteredSubmissions.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <svg
            className="mx-auto h-16 w-16 text-gray-400 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No Submissions Found
          </h3>
          <p className="text-gray-500">
            {filter === "all"
              ? "No students have submitted this assessment yet."
              : filter === "pending"
              ? "No pending submissions to grade."
              : "No graded submissions yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSubmissions.map((submission) => {
            const student = students[submission.studentId] || {};

            return (
              <div
                key={submission.submissionId}
                className="bg-white rounded-lg shadow hover:shadow-md transition p-6"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">
                        {student.name?.charAt(0) ||
                          submission.studentName?.charAt(0) ||
                          "?"}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">
                          {student.name ||
                            submission.studentName ||
                            "Unknown Student"}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {student.email || submission.studentEmail || ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-6 text-sm text-gray-600 mb-3">
                      <div>
                        <span className="font-semibold">Submitted:</span>{" "}
                        {new Date(submission.submittedAt).toLocaleString()}
                      </div>
                      {submission.gradedAt && (
                        <div>
                          <span className="font-semibold">Graded:</span>{" "}
                          {new Date(submission.gradedAt).toLocaleString()}
                        </div>
                      )}
                    </div>

                    {submission.status === "GRADED" && submission.feedback && (
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                        <p className="text-sm font-semibold text-blue-800 mb-1">
                          Your Feedback:
                        </p>
                        <p className="text-sm text-blue-700">
                          {submission.feedback}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="ml-6 text-right">
                    {submission.status === "GRADED" ? (
                      <div className="mb-3">
                        <div className="px-4 py-2 bg-green-100 text-green-800 rounded-lg font-bold text-xl">
                          {submission.score}/{assessment.totalMarks}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {(
                            (submission.score / assessment.totalMarks) *
                            100
                          ).toFixed(1)}
                          %
                        </p>
                      </div>
                    ) : (
                      <div className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg font-semibold mb-3">
                        Pending
                      </div>
                    )}
                    <button
                      onClick={() => handleOpenGrading(submission)}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm"
                    >
                      {submission.status === "GRADED"
                        ? "Edit Grade"
                        : "Grade Now"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Grading Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold text-purple-700 mb-1">
                    Grade Submission
                  </h2>
                  <p className="text-gray-600">
                    Student:{" "}
                    {students[selectedSubmission.studentId]?.name ||
                      selectedSubmission.studentName ||
                      "Unknown"}
                  </p>
                </div>
                <button
                  onClick={handleCloseGrading}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Student Answers */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Student Answers</h3>
                {assessment.questions && assessment.questions.length > 0 ? (
                  <div className="space-y-4">
                    {assessment.questions.map((question, index) => {
                      // Find the answer for this question
                      const answer = selectedSubmission.answers?.find(
                        (a) => a.questionId === question.questionId
                      );

                      return (
                        <div
                          key={question.questionId}
                          className="bg-gray-50 rounded-lg p-4"
                        >
                          <p className="font-semibold mb-2">
                            Q{index + 1}. {question.questionText}
                          </p>
                          <div className="bg-white p-3 rounded border">
                            <p className="text-gray-700">
                              {answer?.answerText ||
                                answer?.selectedOptionText || (
                                  <span className="text-red-500 italic">
                                    Not answered
                                  </span>
                                )}
                            </p>
                          </div>
                          {question.options && (
                            <div className="mt-2 text-sm text-gray-600">
                              <strong>Options:</strong>
                              <ul className="ml-4 mt-1">
                                {question.options.map((opt, optIdx) => (
                                  <li
                                    key={optIdx}
                                    className={
                                      opt.isCorrect
                                        ? "text-green-600 font-semibold"
                                        : ""
                                    }
                                  >
                                    {opt.optionText}{" "}
                                    {opt.isCorrect && "✓ (Correct)"}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-gray-500">No questions available</p>
                )}
              </div>

              {/* Grading Form */}
              <form onSubmit={handleSubmitGrade}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Score (out of {assessment.totalMarks})
                    </label>
                    <input
                      type="number"
                      value={score}
                      onChange={(e) => setScore(e.target.value)}
                      min="0"
                      max={assessment.totalMarks}
                      step="0.5"
                      required
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Enter score"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Feedback (Optional)
                    </label>
                    <textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      rows="4"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Provide feedback to the student..."
                    />
                  </div>

                  <div className="flex gap-4 justify-end pt-4">
                    <button
                      type="button"
                      onClick={handleCloseGrading}
                      disabled={grading}
                      className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={grading}
                      className="px-8 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:bg-gray-400 font-semibold"
                    >
                      {grading ? "Submitting..." : "Submit Grade"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GradeSubmissions;
