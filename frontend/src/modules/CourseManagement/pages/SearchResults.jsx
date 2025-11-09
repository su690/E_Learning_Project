import React, { useEffect, useState, useContext } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import CourseCard from "../components/CourseCard";
import { AppContext } from "../../../shared/context/AppContext";

const API_BASE = "/api/v1";

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const { currentUser, enrollments } = useContext(AppContext);
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    axios
      .get(`${API_BASE}/courses`)
      .then((res) => {
        setCourses(res.data.courses || res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching courses:", err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (query && courses.length > 0) {
      const filtered = courses.filter(
        (course) =>
          course.title.toLowerCase().includes(query.toLowerCase()) ||
          course.description.toLowerCase().includes(query.toLowerCase()) ||
          course.instructor.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredCourses(filtered);
      console.log(`Found ${filtered.length} courses matching "${query}"`);
    } else {
      setFilteredCourses([]);
    }
  }, [query, courses]);

  if (loading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-2 text-purple-700">
        Search Results
      </h1>
      {query && (
        <p className="text-gray-600 mb-6">
          Showing results for: <span className="font-semibold">"{query}"</span>
          {filteredCourses.length > 0 && (
            <span className="text-purple-600 ml-2">
              ({filteredCourses.length}{" "}
              {filteredCourses.length === 1 ? "course" : "courses"} found)
            </span>
          )}
        </p>
      )}

      {!query ? (
        <div className="text-center py-12">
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
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <p className="text-gray-500 text-lg">
            Start searching for courses...
          </p>
        </div>
      ) : filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const isEnrolled = enrollments.some(
              (e) =>
                String(e.student_id) === String(currentUser?.id) &&
                String(e.course_id) === String(course.id)
            );
            const isOwnCourse =
              currentUser?.role === "Instructor" &&
              course.instructorId === currentUser?.id;
            return (
              <CourseCard
                key={course.id}
                course={course}
                isEnrolled={isEnrolled}
                isOwnCourse={isOwnCourse}
              />
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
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
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-gray-500 text-lg mb-2">
            No courses found matching "{query}"
          </p>
          <p className="text-gray-400">Try searching with different keywords</p>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
