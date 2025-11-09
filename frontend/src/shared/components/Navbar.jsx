//Dynamic Navbar
import React, { useContext, useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import logo from "../../../owl-logo.webp";
import SearchBar from "../../modules/CourseManagement/components/SearchBar";
import NotificationIcon from "../../modules/NotificationsAlerts/components/NotificationIcon";

const Navbar = () => {
  const {
    currentUser,
    logout,
    notifications,
    announcementCount,
    setAnnouncementCount,
  } = useContext(AppContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  // Check if current page is login or signup
  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/signup";

  const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);

  // Update notification count whenever notifications change
  useEffect(() => {
    if (notifications && notifications.length > 0) {
      const unreadCount = notifications.filter((n) => !n.read).length;
      setNotificationCount(unreadCount);
    } else {
      setNotificationCount(0);
    }
  }, [notifications]);

  useEffect(() => {
    const fetchAnnouncementCount = async () => {
      if (currentUser?.id && currentUser.role === "Student") {
        try {
          // Fetch enrollments
          const enrollmentResponse = await fetch(
            `/api/v1/enrollments?userId=${currentUser.id}`
          );
          const enrollmentData = await enrollmentResponse.json();
          const enrolledCourseIds = enrollmentData.map((e) => e.course_id);

          if (enrolledCourseIds.length > 0) {
            // Fetch announcements
            const announcementResponse = await fetch("/api/v1/announcements");
            const announcementData = await announcementResponse.json();
            const allAnnouncements =
              announcementData.announcements || announcementData;

            // Load read announcements from localStorage
            const storedRead = localStorage.getItem(
              `readAnnouncements_${currentUser.id}`
            );
            const readSet = storedRead
              ? new Set(JSON.parse(storedRead))
              : new Set();

            // Filter announcements for enrolled courses, not expired, and not read
            const pendingAnnouncements = allAnnouncements.filter(
              (announcement) =>
                enrolledCourseIds.includes(announcement.courseId) &&
                new Date(announcement.expires_at) > new Date() &&
                !readSet.has(announcement.id)
            );

            setAnnouncementCount(pendingAnnouncements.length);
          } else {
            setAnnouncementCount(0);
          }
        } catch (error) {
          console.error("Failed to fetch announcement count:", error);
          setAnnouncementCount(0);
        }
      } else {
        setAnnouncementCount(0);
      }
    };

    fetchAnnouncementCount();

    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (!event.target.closest(".dropdown-container")) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [currentUser, setAnnouncementCount]);

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
        {/* Logo + Brand */}
        <Link
          to={
            currentUser?.role === "Instructor"
              ? "/instructor-dashboard"
              : currentUser?.role === "Student"
              ? "/student-home"
              : "/"
          }
          className="flex items-center gap-2 text-xl font-bold text-purple-700 hover:text-purple-800 transition"
        >
          <img src={logo} alt="EduVeda Logo" className="w-10 h-10" />
          <span>EduVeda</span>
        </Link>

        {/* Search Bar and Links */}
        <div className="flex items-center gap-6 text-gray-700 font-medium">
          {currentUser && <SearchBar />}
          {currentUser && <NotificationIcon count={notificationCount} />}

          {currentUser?.role === "Student" && (
            <>
              <Link
                to="/student-home"
                className={`hover:text-purple-600 transition ${
                  location.pathname === "/student-home"
                    ? "text-purple-600 font-bold border-b-2 border-purple-600 pb-1"
                    : ""
                }`}
              >
                Home
              </Link>
              <Link
                to="/learning-dashboard"
                className={`hover:text-purple-600 transition ${
                  location.pathname === "/learning-dashboard"
                    ? "text-purple-600 font-bold border-b-2 border-purple-600 pb-1"
                    : ""
                }`}
              >
                My Learning
              </Link>
            </>
          )}

          {currentUser?.role === "Instructor" && (
            <Link
              to="/instructor-home"
              className={`hover:text-purple-600 transition ${
                location.pathname === "/instructor-home"
                  ? "text-purple-600 font-bold border-b-2 border-purple-600 pb-1"
                  : ""
              }`}
            >
              Home
            </Link>
          )}

          {currentUser ? (
            <>
              {currentUser.role === "Instructor" && (
                <Link
                  to="/instructor-dashboard"
                  className={`hover:text-purple-600 transition ${
                    location.pathname === "/instructor-dashboard"
                      ? "text-purple-600 font-bold border-b-2 border-purple-600 pb-1"
                      : ""
                  }`}
                >
                  Instructor Dashboard
                </Link>
              )}

              {/* Dropdown Menu */}
              <div className="relative mt-2 dropdown-container">
                <button
                  onClick={toggleDropdown}
                  className="hover:text-purple-600 transition"
                >
                  <svg
                    width="24"
                    height="24"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-50">
                    <div className="py-1">
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-sm text-gray-700 hover:text-purple-600 transition"
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        My Profile
                      </Link>
                      <Link
                        to="/announcements"
                        className="flex items-center justify-between px-4 py-2 text-sm text-gray-700 hover:text-purple-600 transition"
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        <span>Announcements</span>
                        {announcementCount > 0 && (
                          <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0 ml-2">
                            {announcementCount}
                          </span>
                        )}
                      </Link>
                      <button
                        onClick={() => {
                          logout();
                          navigate("/");
                          setIsDropdownOpen(false);
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:text-purple-600 transition"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {!isAuthPage && (
                <>
                  <Link
                    to="/login"
                    className="px-4 py-2 rounded-full bg-purple-100 text-purple-700 font-semibold text-sm hover:bg-purple-200 transition"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold text-sm shadow hover:shadow-lg transition"
                  >
                    Signup
                  </Link>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

//Inder
//
