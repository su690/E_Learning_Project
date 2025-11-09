# Frontend Modules - Domain-Driven Architecture

This directory contains the modular frontend architecture organized by business domains, aligned with backend microservices.

## 📁 Module Structure

### 1. **UserManagement**

Handles all user authentication, authorization, and profile management.

**Pages:**

- `Login.jsx` - User login page
- `Signup.jsx` - User registration page
- `Profile.jsx` - User profile display

**Components:**

- `ProtectedRoute.jsx` - Route guard for authenticated/authorized access
- `SwitchRoleButton.jsx` - Role switching component

**API Endpoints:** `/api/v1/auth/login`, `/api/v1/users`

---

### 2. **CourseManagement**

Manages course creation, editing, browsing, and search functionality.

**Pages:**

- `LandingPage.jsx` - Public landing page with featured courses
- `Home.jsx` - Student home page with all courses
- `SearchResults.jsx` - Course search results
- `SearchPage.jsx` - Course search interface
- `CourseDetail.jsx` - Detailed course information
- `CreateCourse.jsx` - Create new course (Instructor)
- `EditCourse.jsx` - Course edit menu
- `EditCourseVideos.jsx` - Edit course videos/resources
- `InstructorDashboard.jsx` - Instructor course overview
- `InstructorHome.jsx` - Instructor home page

**Components:**

- `CourseCard.jsx` - Reusable course card display
- `SearchBar.jsx` - Course search input

**API Endpoints:** `/api/v1/courses`, `/api/v1/resources`

---

### 3. **EnrollmentManagement**

Handles student enrollment, progress tracking, and learning experience.

**Pages:**

- `Enrollment.jsx` - Course enrollment management
- `LearningDashboard.jsx` - Student's enrolled courses dashboard
- `CoursePlayer.jsx` - Course content player (videos & assessments)

**Components:**

- `EnrollmentCard.jsx` - Enrollment status card

**API Endpoints:** `/api/v1/enrollments`, `/api/v1/module_progress`

---

### 4. **AssessmentEvaluation**

Manages quizzes, assessments, and evaluations.

**Pages:**

- `CreateAssessment.jsx` - Create new assessment (Instructor)
- `EditCourseAssessments.jsx` - Edit/manage course assessments

**Components:**

- `AssessmentCard.jsx` - Assessment display card

**API Endpoints:** `/api/v1/assessments`, `/api/v1/submissions`

---

### 5. **NotificationsAlerts**

Handles system notifications and course announcements.

**Pages:**

- `Notifications.jsx` - User notifications page
- `Announcements.jsx` - Course announcements page
- `CreateAnnouncement.jsx` - Create new announcement (Instructor)

**Components:**

- `NotificationIcon.jsx` - Notification bell icon with badge
- `NotificationsCard.jsx` - Notification display card

**API Endpoints:** `/api/v1/notifications`, `/api/v1/announcements`

---

## 🔄 Shared Resources

Located in `/src/shared/`:

### Context

- `AppContext.jsx` - Global application state (user, enrollments, notifications)

### Components

- `Navbar.jsx` - Global navigation bar (used across all modules)

---

## 🎯 Module Independence

Each module is designed to be:

- **Self-contained**: All related files in one directory
- **Domain-focused**: Aligns with backend microservice domains
- **Maintainable**: Easy to locate and modify features
- **Scalable**: Can evolve into micro-frontends

---

## 📊 Import Path Examples

**From a Page to Shared Context:**

```jsx
import { AppContext } from "../../../shared/context/AppContext";
```

**From a Page to Component in Same Module:**

```jsx
import CourseCard from "../components/CourseCard";
```

**In App.jsx:**

```jsx
import Login from "./modules/UserManagement/pages/Login";
import Navbar from "./shared/components/Navbar";
```

---

## 🚀 Migration Status

✅ **Completed:**

- All 5 modules created with proper directory structure
- All pages and components moved to respective modules
- All import paths updated
- App.jsx refactored with new paths
- Shared resources extracted

✅ **Functionality Preserved:**

- All original features working
- No breaking changes
- API calls unchanged

---

## 📝 Future Enhancements

1. **Service Layer**: Add `services/` files for API calls in each module
2. **Module Exports**: Create index.js for cleaner imports
3. **Module State**: Consider local state management per module
4. **Testing**: Add module-specific test suites
5. **Micro-Frontend**: Potential migration to independent deployments

---

## 🏗️ Architecture Benefits

1. **Clear Boundaries** - Features grouped by business domain
2. **Team Scalability** - Teams can own specific modules
3. **Code Organization** - Related code lives together
4. **Reduced Coupling** - Modules interact through defined interfaces
5. **Easier Refactoring** - Changes localized to specific modules

---

_Last Updated: November 2, 2025_
