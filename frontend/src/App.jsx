import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Shared Components & Context
import Navbar from "./shared/components/Navbar";
import { AppProvider } from "./shared/context/AppContext";

// UserManagement Module
import Auth from "./modules/UserManagement/pages/Auth";
import Profile from "./modules/UserManagement/pages/Profile";
import EditProfile from "./modules/UserManagement/pages/EditProfile";
import ProtectedRoute from "./modules/UserManagement/components/ProtectedRoute";

// CourseManagement Module
import LandingPage from "./modules/CourseManagement/pages/LandingPage";
import Home from "./modules/CourseManagement/pages/Home";
import SearchResults from "./modules/CourseManagement/pages/SearchResults";
import CourseDetail from "./modules/CourseManagement/pages/CourseDetail";
import InstructorDashboard from "./modules/CourseManagement/pages/InstructorDashboard";
import CreateCourse from "./modules/CourseManagement/pages/CreateCourse";
import EditCourse from "./modules/CourseManagement/pages/EditCourse";
import EditCourseVideos from "./modules/CourseManagement/pages/EditCourseVideos";
import InstructorHome from "./modules/CourseManagement/pages/InstructorHome";

// EnrollmentManagement Module
import Enrollment from "./modules/EnrollmentManagement/pages/Enrollment";
import LearningDashboard from "./modules/EnrollmentManagement/pages/LearningDashboard";
import CoursePlayer from "./modules/EnrollmentManagement/pages/CoursePlayer";
import Certificate from "./modules/EnrollmentManagement/pages/Certificate";

// AssessmentEvaluation Module
import CreateAssessment from "./modules/AssessmentEvaluation/pages/CreateAssessment";
import EditCourseAssessments from "./modules/AssessmentEvaluation/pages/EditCourseAssessments";
import TakeAssessment from "./modules/AssessmentEvaluation/pages/TakeAssessment";
import MyGrades from "./modules/AssessmentEvaluation/pages/MyGrades";
import GradeSubmissions from "./modules/AssessmentEvaluation/pages/GradeSubmissions";

// NotificationsAlerts Module
import Notifications from "./modules/NotificationsAlerts/pages/Notifications";
import Announcements from "./modules/NotificationsAlerts/pages/Announcements";
import CreateAnnouncement from "./modules/NotificationsAlerts/pages/CreateAnnouncement";

// Debug Pages
import DebugUser from "./pages/DebugUser";

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="min-h-screen bg-gray-100">
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Auth />} />
            <Route path="/signup" element={<Auth />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route
              path="/course-player/:courseId"
              element={
                <ProtectedRoute role={["Student", "Instructor"]}>
                  <CoursePlayer />
                </ProtectedRoute>
              }
            />
            <Route
              path="/enroll"
              element={
                <ProtectedRoute role="Student">
                  <Enrollment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <Notifications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/announcements"
              element={
                <ProtectedRoute>
                  <Announcements />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-profile"
              element={
                <ProtectedRoute>
                  <EditProfile />
                </ProtectedRoute>
              }
            />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/debug-user" element={<DebugUser />} />

            {/* Protected Student Routes */}
            <Route
              path="/student-home"
              element={
                <ProtectedRoute role="Student">
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learning-dashboard"
              element={
                <ProtectedRoute role="Student">
                  <LearningDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/certificate/:courseId"
              element={
                <ProtectedRoute role={["Student", "Instructor"]}>
                  <Certificate />
                </ProtectedRoute>
              }
            />

            {/* Protected Instructor Routes */}
            <Route
              path="/instructor-home"
              element={
                <ProtectedRoute role="Instructor">
                  <InstructorHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="/instructor-dashboard"
              element={
                <ProtectedRoute role="Instructor">
                  <InstructorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-course"
              element={
                <ProtectedRoute role="Instructor">
                  <CreateCourse />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-course/:id"
              element={
                <ProtectedRoute role="Instructor">
                  <EditCourse />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-course/:id/videos"
              element={
                <ProtectedRoute role="Instructor">
                  <EditCourseVideos />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-course/:id/assessments"
              element={
                <ProtectedRoute role="Instructor">
                  <EditCourseAssessments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-assessment"
              element={
                <ProtectedRoute role="Instructor">
                  <CreateAssessment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-announcement"
              element={
                <ProtectedRoute role="Instructor">
                  <CreateAnnouncement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/take-assessment/:assessmentId"
              element={
                <ProtectedRoute role="Student">
                  <TakeAssessment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-grades"
              element={
                <ProtectedRoute role="Student">
                  <MyGrades />
                </ProtectedRoute>
              }
            />
            <Route
              path="/grade-submissions/:assessmentId"
              element={
                <ProtectedRoute role="Instructor">
                  <GradeSubmissions />
                </ProtectedRoute>
              }
            />
          </Routes>
          <ToastContainer
            position="top-center"
            autoClose={2000}
            transition={Slide}
          />
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
