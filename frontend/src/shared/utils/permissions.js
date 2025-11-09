export const isCourseOwner = (user, course) => {
  if (!user || !course) return false;
  return String(user.id) === String(course.instructorId);
};

export const canEnrollInCourse = (user, course) => {
  // Guests and students can enroll. Instructors may enroll only in courses they did not create.
  if (!user) return true; // allow guests to enroll (adjust if your app requires auth)
  if (user.role === 'instructor') {
    return String(user.id) !== String(course.instructorId);
  }
  return true;
};
