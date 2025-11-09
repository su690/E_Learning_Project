import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import YouTube from "react-youtube";
import { FaCheck } from "react-icons/fa";
import { AppContext } from "../../../shared/context/AppContext";

const API_BASE = "/api/v1";

export default function CoursePlayer() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useContext(AppContext);

  const [course, setCourse] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [resources, setResources] = useState([]);
  const [playlist, setPlaylist] = useState([]);
  const [activeItem, setActiveItem] = useState(null);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);
  const [progress, setProgress] = useState({});
  const [videoWatched, setVideoWatched] = useState(false);
  const [completionPercentage, setCompletionPercentage] = useState(0);

  useEffect(() => {
    if (!currentUser) navigate("/");
  }, [currentUser, navigate]);

  useEffect(() => {
    if (!courseId) return;

    axios
      .get(`${API_BASE}/courses/${courseId}`)
      .then((res) => setCourse(res.data))
      .catch((err) => console.error("Error fetching course:", err));

    axios
      .get(`${API_BASE}/assessments?courseId=${courseId}`)
      .then((res) => setAssessments(res.data.assessments || res.data))
      .catch((err) => console.error("Error fetching assessments:", err));

    axios
      .get(`${API_BASE}/resources?courseId=${courseId}`)
      .then((res) => setResources(res.data))
      .catch((err) => console.error("Error fetching resources:", err));

    // Fetch progress for the current user and course
    if (currentUser?.id) {
      axios
        .get(
          `${API_BASE}/module_progress?user_id=${currentUser.id}&course_id=${courseId}`
        )
        .then((res) => {
          const progressData = res.data.module_progress || res.data;
          const progressMap = {};
          progressData.forEach((p) => {
            progressMap[p.resource_id] = p.completed;
          });
          setProgress(progressMap);
        })
        .catch((err) => console.error("Error fetching progress:", err));
    }
  }, [courseId, currentUser]);

  useEffect(() => {
    if (!course) return;
    const combined = [...(resources || []), ...(assessments || [])];
    setPlaylist(combined);
    if (combined.length > 0 && !activeItem) setActiveItem(combined[0]);

    // Calculate completion percentage when playlist changes
    const totalItems = combined.length;
    const completedCount = Object.values(progress).filter(Boolean).length;
    const percentage =
      totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

    // Debug logging
    console.log("🎓 CoursePlayer Progress Update:");
    console.log("Total Items:", totalItems);
    console.log("Completed Count:", completedCount);
    console.log("Percentage:", percentage + "%");
    console.log("Progress Object:", progress);

    setCompletionPercentage(percentage);
  }, [course, resources, assessments, progress]); // eslint-disable-line react-hooks/exhaustive-deps

  const isAssessment = (item) => item.questions !== undefined;

  const handleAnswerChange = (qIdx, value) => {
    setAnswers({ ...answers, [qIdx]: value });
  };

  const handleNextItem = () => {
    const currentIndex = playlist.findIndex(
      (item) => item.id === activeItem?.id
    );
    if (currentIndex < playlist.length - 1) {
      setActiveItem(playlist[currentIndex + 1]);
      setAnswers({});
      setScore(null);
      setVideoWatched(false);
    }
  };

  const handlePreviousItem = () => {
    const currentIndex = playlist.findIndex(
      (item) => item.id === activeItem?.id
    );
    if (currentIndex > 0) {
      setActiveItem(playlist[currentIndex - 1]);
      setAnswers({});
      setScore(null);
      setVideoWatched(false);
    }
  };

  const markVideoComplete = () => {
    if (!activeItem || isAssessment(activeItem)) return;

    if (!currentUser || !currentUser.id) {
      console.error(
        "❌ Cannot save progress: currentUser or currentUser.id is missing",
        currentUser
      );
      return;
    }

    const newProgress = { ...progress, [activeItem.id]: true };
    setProgress(newProgress);

    // Update completion percentage
    const totalItems = playlist.length;
    const completedCount = Object.values(newProgress).filter(Boolean).length;
    const percentage =
      totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;
    setCompletionPercentage(percentage);

    const progressData = {
      user_id: currentUser.id,
      resource_id: activeItem.id,
      course_id: courseId,
      completed: true,
      completed_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    console.log("💾 Saving video progress:", progressData);

    // Update backend
    axios
      .post(`${API_BASE}/module_progress`, progressData)
      .then((res) => console.log("✅ Video progress saved:", res.data))
      .catch((err) => console.error("❌ Error updating progress:", err));
  };

  const handleSubmitQuiz = () => {
    const allAnswered = activeItem.questions.every(
      (_, idx) => answers[idx] !== undefined
    );
    if (!allAnswered) {
      alert("Please answer all questions before submitting.");
      return;
    }

    let scoreCount = 0;
    activeItem.questions.forEach((q, idx) => {
      if (answers[idx] === q.answer) scoreCount++;
    });
    setScore(`${scoreCount}/${activeItem.questions.length}`);

    // Mark assessment as complete
    if (!currentUser || !currentUser.id) {
      console.error(
        "❌ Cannot save progress: currentUser or currentUser.id is missing",
        currentUser
      );
      return;
    }

    const newProgress = { ...progress, [activeItem.id]: true };
    setProgress(newProgress);

    // Update completion percentage
    const totalItems = playlist.length;
    const completedCount = Object.values(newProgress).filter(Boolean).length;
    const percentage =
      totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;
    setCompletionPercentage(percentage);

    const progressData = {
      user_id: currentUser.id,
      resource_id: activeItem.id,
      course_id: courseId,
      completed: true,
      completed_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    console.log("💾 Saving assessment progress:", progressData);

    // Save progress to backend
    axios
      .post(`${API_BASE}/module_progress`, progressData)
      .then((res) => console.log("✅ Assessment progress saved:", res.data))
      .catch((err) =>
        console.error("❌ Error saving assessment progress:", err)
      );
  };

  if (!course || !playlist) {
    return <p className="text-center mt-10">Loading...</p>;
  }

  const currentIndex = playlist.findIndex((item) => item.id === activeItem?.id);
  const completedCount = Object.values(progress).filter(Boolean).length;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Course Header with Progress */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">{course.title}</h1>
            <p className="text-gray-600 mt-1">{course.description}</p>
          </div>
          <button
            onClick={() => navigate("/learning-dashboard")}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition flex items-center gap-2"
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
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Dashboard
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">
                Course Progress
              </span>
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full font-medium">
                {completedCount} of {playlist.length} items completed
              </span>
            </div>
            <span className="text-lg font-bold text-gray-800">
              {completionPercentage}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                completionPercentage === 100
                  ? "bg-green-500"
                  : completionPercentage >= 75
                  ? "bg-blue-500"
                  : completionPercentage >= 50
                  ? "bg-yellow-500"
                  : "bg-orange-500"
              }`}
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
          {completionPercentage === 100 && (
            <div className="mt-4 bg-green-50 border-l-4 border-green-500 p-4 rounded">
              <div className="flex items-center gap-3">
                <svg
                  className="w-6 h-6 text-green-500"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <div>
                  <p className="font-semibold text-green-800">
                    Congratulations! Course Completed! 🎉
                  </p>
                  <p className="text-sm text-green-700">
                    You've finished all modules and assessments.
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/certificate/${courseId}`)}
                  className="ml-auto px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                >
                  View Certificate
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Playlist Sidebar */}
        <div className="md:col-span-1 border rounded-lg p-4 bg-white shadow-sm overflow-y-auto max-h-[calc(100vh-350px)]">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
            </svg>
            Course Playlist
          </h2>
          <ul className="space-y-2">
            {playlist.map((item) => {
              const isCompleted = progress[item.id];
              return (
                <li
                  key={item.id}
                  title={
                    isAssessment(item)
                      ? `Quiz: ${item.title}`
                      : `Lecture: ${item.title}`
                  }
                  className={`p-2 rounded cursor-pointer transition duration-200 ease-in-out transform ${
                    activeItem?.id === item.id ? "font-medium" : ""
                  } hover:border hover:border-black ${
                    isCompleted ? "bg-green-100" : ""
                  }`}
                  onClick={() => {
                    setActiveItem(item);
                    setAnswers({});
                    setScore(null);
                    setVideoWatched(false);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span>
                      {isAssessment(item)
                        ? `📘 Quiz: ${item.title}`
                        : `▶️ ${item.title}`}
                    </span>
                    {isCompleted && <FaCheck className="text-green-600" />}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Main Content Area */}
        <div className="md:col-span-2">
          {activeItem ? (
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              {/* Content Header */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {isAssessment(activeItem) ? (
                      <svg
                        className="w-6 h-6"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                        <path
                          fillRule="evenodd"
                          d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-6 h-6"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                    <div>
                      <h2 className="text-xl font-bold">{activeItem.title}</h2>
                      <p className="text-blue-100 text-sm">
                        {isAssessment(activeItem)
                          ? "Assessment"
                          : `Video • ${activeItem.duration || "Duration N/A"}`}
                      </p>
                    </div>
                  </div>
                  {progress[activeItem.id] && (
                    <div className="flex items-center gap-2 bg-green-500 px-3 py-1 rounded-full">
                      <FaCheck className="text-white" />
                      <span className="text-sm font-medium">Completed</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Content Body */}
              <div className="p-6">
                {isAssessment(activeItem) ? (
                  <>
                    <div className="mb-6">
                      <p className="text-gray-600">
                        {activeItem.description ||
                          "Complete the following questions to test your knowledge."}
                      </p>
                    </div>
                    {activeItem.questions.map((q, idx) => (
                      <div
                        key={idx}
                        className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200"
                      >
                        <p className="font-semibold text-gray-800 mb-3">
                          Question {idx + 1}: {q.text}
                        </p>
                        <div className="space-y-2">
                          {q.options.map((opt, oIdx) => (
                            <label
                              key={oIdx}
                              className="flex items-center p-3 bg-white rounded border border-gray-200 hover:bg-blue-50 cursor-pointer transition"
                            >
                              <input
                                type="radio"
                                name={`q${idx}`}
                                value={opt}
                                checked={answers[idx] === opt}
                                onChange={(e) =>
                                  handleAnswerChange(idx, e.target.value)
                                }
                                className="mr-3 w-4 h-4 text-blue-600"
                              />
                              <span className="text-gray-700">{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={handleSubmitQuiz}
                      className="w-full md:w-auto px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium flex items-center justify-center gap-2"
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
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      Submit Quiz
                    </button>
                    {score && (
                      <div className="mt-6 p-4 bg-green-50 border-l-4 border-green-500 rounded">
                        <p className="text-green-800 font-semibold flex items-center gap-2">
                          <svg
                            className="w-5 h-5"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Quiz Submitted! You scored: {score}
                        </p>
                      </div>
                    )}
                  </>
                ) : activeItem.youtubeId ? (
                  <div>
                    <YouTube
                      videoId={activeItem.youtubeId}
                      opts={{
                        width: "100%",
                        height: "480",
                        playerVars: {
                          autoplay: 0,
                          modestbranding: 1,
                          rel: 0,
                        },
                      }}
                      onEnd={() => {
                        setVideoWatched(true);
                        markVideoComplete();
                      }}
                    />
                    <div className="mt-4 flex items-center justify-between">
                      {videoWatched && !progress[activeItem.id] && (
                        <div className="flex-1 p-3 bg-green-50 border border-green-200 rounded-lg">
                          <p className="text-green-800 font-semibold flex items-center gap-2">
                            <svg
                              className="w-5 h-5"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            Video completed! Progress saved.
                          </p>
                        </div>
                      )}
                      {!progress[activeItem.id] && (
                        <button
                          onClick={markVideoComplete}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium flex items-center gap-2"
                        >
                          <FaCheck />
                          Mark as Complete
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <svg
                      className="w-16 h-16 mx-auto text-gray-300 mb-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                    <p className="text-red-500 font-medium">
                      Video not available
                    </p>
                  </div>
                )}
              </div>

              {/* Navigation Footer */}
              <div className="border-t border-gray-200 p-4 bg-gray-50">
                <div className="flex items-center justify-between">
                  <button
                    onClick={handlePreviousItem}
                    disabled={currentIndex === 0}
                    className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition ${
                      currentIndex === 0
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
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
                    Previous
                  </button>

                  <span className="text-sm text-gray-600 font-medium">
                    {currentIndex + 1} of {playlist.length}
                  </span>

                  <button
                    onClick={handleNextItem}
                    disabled={currentIndex === playlist.length - 1}
                    className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition ${
                      currentIndex === playlist.length - 1
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    Next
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
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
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
                  d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"
                />
              </svg>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                No Content Selected
              </h3>
              <p className="text-gray-500">
                Select a lecture or quiz from the playlist to start learning
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
