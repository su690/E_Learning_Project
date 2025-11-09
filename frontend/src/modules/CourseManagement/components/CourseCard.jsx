// src/components/CourseCard.jsx
import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { AppContext } from "../../../shared/context/AppContext";

const API_BASE = "/api/v1";

export default function CourseCard({
  course,
  isEnrolled,
  showEnroll,
  onEnroll,
  isOwnCourse,
}) {
  const navigate = useNavigate();
  const { currentUser } = useContext(AppContext);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isEnrolled && currentUser?.id) {
      // Fetch progress for enrolled courses
      axios
        .get(
          `${API_BASE}/module_progress?user_id=${currentUser.id}&course_id=${course.id}`
        )
        .then((res) => {
          setProgress(res.data.progress || 0);
        })
        .catch((err) => console.error("Error fetching progress:", err));
    }
  }, [isEnrolled, currentUser, course.id]);

  const handleCardClick = () => {
    if (isOwnCourse) {
      toast.info("You cannot enroll in your own course");
      return;
    }
    navigate(`/courses/${course.id}`);
  };

  return (
    <div
      className={`relative bg-white border rounded-2xl shadow-md hover:shadow-xl transition transform hover:-translate-y-1 duration-300 overflow-hidden ${
        isOwnCourse ? "opacity-75" : ""
      }`}
    >
      {/* Course Image */}
      <img
        src={course.image}
        alt={course.title}
        className={`w-full h-44 object-cover ${
          isOwnCourse ? "" : "cursor-pointer"
        }`}
        onClick={handleCardClick}
      />

      {/* Content */}
      <div
        className={`p-5 ${isOwnCourse ? "" : "cursor-pointer"}`}
        onClick={handleCardClick}
      >
        <h3 className="font-bold text-lg text-gray-800">{course.title}</h3>
        <p className="text-gray-500 text-sm mt-1">{course.instructor}</p>
        <p className="text-gray-800 font-semibold mt-2">{course.price}</p>
        {isEnrolled && (
          <div className="mt-2">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {Math.round(progress)}% Complete
            </p>
          </div>
        )}
      </div>

      {/* Enrolled Badge or Enroll Button */}
      {isEnrolled ? (
        <div className="absolute bottom-3 right-3">
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700 shadow-sm">
            Enrolled
          </span>
        </div>
      ) : showEnroll ? (
        <div className="p-5 pt-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEnroll();
            }}
            className="w-full bg-green-500 text-white px-3 py-2 rounded-md hover:bg-green-600"
          >
            Enroll
          </button>
        </div>
      ) : null}
    </div>
  );
}
