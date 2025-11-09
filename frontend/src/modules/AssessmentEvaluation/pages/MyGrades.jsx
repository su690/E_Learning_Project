import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AppContext } from "../../../shared/context/AppContext";
import {
  getStudentSubmissions,
  getAssessment,
} from "../../../services/assessmentService";

const MyGrades = () => {
  const navigate = useNavigate();
  const { currentUser } = useContext(AppContext);

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, graded, pending
  const [courses, setCourses] = useState({});
  const [assessments, setAssessments] = useState({});

  useEffect(() => {
    if (!currentUser || currentUser.role !== "Student") {
      toast.error("Only students can view grades");
      navigate("/");
      return;
    }

    fetchGrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, navigate]);

  const fetchGrades = async () => {
    try {
      setLoading(true);

      // Fetch all submissions for the current student
      const submissionsData = await getStudentSubmissions(currentUser.id);

      // Fetch assessment details for each submission
      const assessmentsMap = {};
      const coursesMap = {};

      for (const submission of submissionsData) {
        if (!assessmentsMap[submission.assessmentId]) {
          try {
            const assessmentData = await getAssessment(
              submission.assessmentId,
              currentUser.id,
              currentUser.role
            );
            assessmentsMap[submission.assessmentId] = assessmentData;

            // Store course info from assessment
            if (assessmentData.courseId && assessmentData.courseName) {
              coursesMap[assessmentData.courseId] = {
                id: assessmentData.courseId,
                name: assessmentData.courseName,
              };
            }
          } catch (err) {
            console.error(
              `Error fetching assessment ${submission.assessmentId}:`,
              err
            );
          }
        }
      }

      setCourses(coursesMap);
      setAssessments(assessmentsMap);
      setSubmissions(submissionsData);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching grades:", err);
      toast.error("Failed to load grades");
      setLoading(false);
    }
  };

  const filteredSubmissions = submissions.filter((submission) => {
    if (filter === "graded") return submission.status === "GRADED";
    if (filter === "pending") return submission.status === "SUBMITTED";
    return true;
  });

  const calculateStats = () => {
    const graded = submissions.filter((s) => s.status === "GRADED");
    const totalMarks = graded.reduce((sum, s) => {
      const assessment = assessments[s.assessmentId];
      return sum + (assessment?.totalMarks || 0);
    }, 0);
    const obtainedMarks = graded.reduce((sum, s) => sum + (s.score || 0), 0);
    const percentage =
      totalMarks > 0 ? ((obtainedMarks / totalMarks) * 100).toFixed(2) : 0;

    return {
      total: submissions.length,
      graded: graded.length,
      pending: submissions.filter((s) => s.status === "SUBMITTED").length,
      percentage,
      obtainedMarks,
      totalMarks,
    };
  };

  const stats = calculateStats();

  const getGradeColor = (score, totalMarks) => {
    const percentage = (score / totalMarks) * 100;
    if (percentage >= 90) return "text-green-600 bg-green-100";
    if (percentage >= 75) return "text-blue-600 bg-blue-100";
    if (percentage >= 60) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-purple-700 mb-2">My Grades</h1>
        <p className="text-gray-600">
          View all your assessment grades and performance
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
          <p className="text-gray-500 text-sm mb-1">Overall Performance</p>
          <p className="text-3xl font-bold text-blue-600">
            {stats.percentage}%
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {stats.obtainedMarks}/{stats.totalMarks} marks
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
            onClick={() => setFilter("graded")}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === "graded"
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Graded ({stats.graded})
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
          <p className="text-gray-500 mb-6">
            {filter === "all"
              ? "You haven't submitted any assessments yet."
              : filter === "graded"
              ? "No graded submissions yet."
              : "No pending submissions."}
          </p>
          <button
            onClick={() => navigate("/learning-dashboard")}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Go to Learning Dashboard
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSubmissions.map((submission) => {
            const assessment = assessments[submission.assessmentId] || {};
            const course = courses[assessment.courseId] || {};

            return (
              <div
                key={submission.submissionId}
                className="bg-white rounded-lg shadow hover:shadow-md transition p-6"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-purple-700 mb-1">
                      {assessment.title ||
                        submission.assessmentTitle ||
                        "Assessment"}
                    </h3>
                    <p className="text-sm text-gray-500 mb-3">
                      {course.name || assessment.courseName || "Course"} •{" "}
                      {assessment.assessmentType || "Assessment"}
                    </p>

                    <div className="flex gap-6 text-sm text-gray-600">
                      <div>
                        <span className="font-semibold">Submitted:</span>{" "}
                        {new Date(submission.submittedAt).toLocaleDateString()}
                      </div>
                      {submission.gradedAt && (
                        <div>
                          <span className="font-semibold">Graded:</span>{" "}
                          {new Date(submission.gradedAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>

                    {submission.feedback && (
                      <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                        <p className="text-sm font-semibold text-blue-800 mb-1">
                          Instructor Feedback:
                        </p>
                        <p className="text-sm text-blue-700">
                          {submission.feedback}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="ml-6 text-right">
                    {submission.status === "GRADED" ? (
                      <div
                        className={`px-4 py-2 rounded-lg font-bold text-2xl ${getGradeColor(
                          submission.score,
                          assessment.totalMarks
                        )}`}
                      >
                        {submission.score}/{assessment.totalMarks}
                      </div>
                    ) : (
                      <div className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg font-semibold">
                        Pending
                      </div>
                    )}
                    <p className="text-xs text-gray-500 mt-2">
                      {submission.status === "GRADED"
                        ? `${(
                            (submission.score / assessment.totalMarks) *
                            100
                          ).toFixed(1)}%`
                        : "Awaiting Grade"}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyGrades;
