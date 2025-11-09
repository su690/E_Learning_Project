// src/pages/LearningDashboard.jsx
import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../../../shared/context/AppContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_BASE = "/api/v1";

export default function LearningDashboard() {
  const { currentUser, enrollments } = useContext(AppContext);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [courseProgress, setCourseProgress] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser || loading) return;

    setLoading(true);

    // Fetch all courses
    axios
      .get(`${API_BASE}/courses`)
      .then(async (res) => {
        const allCourses = res.data.courses || res.data;
        const myCourses = allCourses.filter((course) =>
          enrollments?.some(
            (e) =>
              String(e.student_id) === String(currentUser.id) &&
              String(e.course_id) === String(course.id)
          )
        );
        setEnrolledCourses(myCourses);

        // Fetch submissions ONCE for all courses (optimization)
        const submissionsRes = await axios.get(
          `${API_BASE}/submissions?studentId=${currentUser.id}`
        );
        const allSubmissions =
          submissionsRes.data.submissions || submissionsRes.data || [];

        // Fetch progress for each course
        const progressPromises = myCourses.map(async (course) => {
          try {
            // Get all resources for this course
            const resourcesRes = await axios.get(
              `${API_BASE}/resources?courseId=${course.id}`
            );
            const resources =
              resourcesRes.data.resources || resourcesRes.data || [];

            // Get all assessments for this course
            const assessmentsRes = await axios.get(
              `${API_BASE}/assessments?courseId=${course.id}`
            );
            const assessments =
              assessmentsRes.data.assessments || assessmentsRes.data || [];

            const totalItems = resources.length + assessments.length;

            // Get progress for this course
            const progressRes = await axios.get(
              `${API_BASE}/module_progress?user_id=${currentUser.id}&course_id=${course.id}`
            );
            const progressData =
              progressRes.data.module_progress || progressRes.data || [];
            const completedItems = progressData.filter(
              (p) => p.completed
            ).length;

            // Filter submissions for this course (use pre-fetched data)
            const courseSubmissions = allSubmissions.filter((s) =>
              assessments.some((a) => String(a.id) === String(s.assessmentId))
            );

            return {
              courseId: course.id,
              totalVideos: resources.length,
              totalAssessments: assessments.length,
              totalItems,
              completedVideos: progressData.filter(
                (p) =>
                  p.completed &&
                  resources.some((r) => String(r.id) === String(p.resource_id))
              ).length,
              submittedAssessments: courseSubmissions.length,
              completedItems,
              percentage:
                totalItems > 0
                  ? Math.round((completedItems / totalItems) * 100)
                  : 0,
            };
          } catch (err) {
            console.error(
              `Error fetching progress for course ${course.id}:`,
              err
            );
            return {
              courseId: course.id,
              totalItems: 0,
              completedItems: 0,
              percentage: 0,
            };
          }
        });

        const progressData = await Promise.all(progressPromises);
        const progressMap = {};
        progressData.forEach((p) => {
          progressMap[p.courseId] = p;
        });
        setCourseProgress(progressMap);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching courses:", err);
        setLoading(false);
      });
  }, [currentUser, enrollments]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!currentUser) return <p className="text-center mt-10">Loading...</p>;

  // Calculate overall stats
  const totalCourses = enrolledCourses.length;
  const completedCourses = Object.values(courseProgress).filter(
    (p) => p.percentage === 100
  ).length;
  const averageProgress =
    totalCourses > 0
      ? Math.round(
          Object.values(courseProgress).reduce(
            (sum, p) => sum + p.percentage,
            0
          ) / totalCourses
        )
      : 0;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header with Stats */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            My Learning Dashboard
          </h2>
          <p className="text-gray-600 mt-1">
            Track your progress and continue learning
          </p>
        </div>
        <button
          onClick={() => navigate("/my-grades")}
          className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center gap-2"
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
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          View My Grades
        </button>
      </div>

      {/* Overall Stats Cards */}
      {enrolledCourses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">
                  Total Courses
                </p>
                <p className="text-4xl font-bold mt-2">{totalCourses}</p>
              </div>
              <div className="bg-blue-400 bg-opacity-30 rounded-full p-3">
                <svg
                  className="w-8 h-8"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Completed</p>
                <p className="text-4xl font-bold mt-2">{completedCourses}</p>
              </div>
              <div className="bg-green-400 bg-opacity-30 rounded-full p-3">
                <svg
                  className="w-8 h-8"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">
                  Average Progress
                </p>
                <p className="text-4xl font-bold mt-2">{averageProgress}%</p>
              </div>
              <div className="bg-purple-400 bg-opacity-30 rounded-full p-3">
                <svg
                  className="w-8 h-8"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Course Cards */}
      {enrolledCourses.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <svg
            className="w-20 h-20 mx-auto text-gray-300 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          </svg>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No Courses Yet
          </h3>
          <p className="text-gray-500 mb-6">
            You haven't enrolled in any courses yet. Start learning today!
          </p>
          <button
            onClick={() => navigate("/student-home")}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Browse Courses
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrolledCourses.map((course) => {
            const progress = courseProgress[course.id] || {
              percentage: 0,
              completedVideos: 0,
              totalVideos: 0,
              submittedAssessments: 0,
              totalAssessments: 0,
            };
            const isCompleted = progress.percentage === 100;

            return (
              <div
                key={course.id}
                className="bg-white shadow-md rounded-lg overflow-hidden hover:shadow-xl transition transform hover:-translate-y-1"
              >
                {/* Course Image with Badge */}
                <div className="relative">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="w-full h-40 object-cover"
                  />
                  {isCompleted && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Completed
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="text-indigo-600 font-semibold text-sm mb-3">
                    {course.price}
                  </p>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-medium text-gray-600">
                        Progress
                      </span>
                      <span className="text-xs font-bold text-gray-800">
                        {progress.percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div
                        className={`h-2.5 rounded-full transition-all duration-500 ${
                          progress.percentage === 100
                            ? "bg-green-500"
                            : progress.percentage >= 75
                            ? "bg-blue-500"
                            : progress.percentage >= 50
                            ? "bg-yellow-500"
                            : "bg-orange-500"
                        }`}
                        style={{ width: `${progress.percentage}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className="bg-blue-50 rounded-lg p-2">
                      <p className="text-xs text-gray-600">Videos</p>
                      <p className="text-sm font-bold text-blue-700">
                        {progress.completedVideos}/{progress.totalVideos}
                      </p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-2">
                      <p className="text-xs text-gray-600">Assessments</p>
                      <p className="text-sm font-bold text-purple-700">
                        {progress.submittedAssessments}/
                        {progress.totalAssessments}
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/course-player/${course.id}`)}
                      className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm"
                    >
                      {progress.percentage === 0
                        ? "Start Learning"
                        : "Continue"}
                    </button>
                    {isCompleted && (
                      <button
                        onClick={() => navigate(`/certificate/${course.id}`)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium text-sm flex items-center gap-1"
                        title="View Certificate"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="hidden sm:inline">Certificate</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
