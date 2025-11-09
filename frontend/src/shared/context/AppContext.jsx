import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  useCallback,
} from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { authService } from "../../services/userManagementService";

const API_BASE = "/api/v1";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Read and normalize currentUser from localStorage once
  const _storedUser = JSON.parse(localStorage.getItem("currentUser")) || null;
  const normalizedStoredUser = _storedUser
    ? {
        ..._storedUser,
        id:
          _storedUser.id != null && Number.isFinite(Number(_storedUser.id))
            ? Number(_storedUser.id)
            : null,
      }
    : null;
  const [currentUser, setCurrentUser] = useState(normalizedStoredUser);
  const [enrollments, setEnrollments] = useState([]);
  const [notifications, setNotifications] = useState(() => {
    if (currentUser) {
      return (
        JSON.parse(localStorage.getItem(`notifications_${currentUser.id}`)) ||
        []
      );
    }
    return [];
  });
  const [announcementCount, setAnnouncementCount] = useState(0);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
      // Load user-specific notifications
      const savedNotifications =
        JSON.parse(localStorage.getItem(`notifications_${currentUser.id}`)) ||
        [];
      setNotifications(savedNotifications);
    } else {
      localStorage.removeItem("currentUser");
    }
  }, [currentUser]);

  useEffect(() => {
    const fetchEnrollments = async () => {
      // only fetch when we have a valid numeric user id
      if (currentUser && Number.isFinite(Number(currentUser.id))) {
        try {
          const res = await axios.get(
            `${API_BASE}/enrollments?userId=${currentUser.id}`
          );
          setEnrollments(res.data.enrollments || res.data);
        } catch (err) {
          console.error("Error fetching enrollments:", err);
          setEnrollments([]);
        }
      } else {
        // If user exists but id is missing, log to help debug
        if (currentUser && (currentUser.id === null || currentUser.id === undefined)) {
          console.warn("currentUser present but id is null/undefined:", currentUser);
        }
        setEnrollments([]);
      }
    };
    fetchEnrollments();
  }, [currentUser]);

  const refreshEnrollments = async () => {
    if (currentUser && Number.isFinite(Number(currentUser.id))) {
      try {
        const res = await axios.get(
          `${API_BASE}/enrollments?userId=${currentUser.id}`
        );
        setEnrollments(res.data.enrollments || res.data);
      } catch (err) {
        console.error("Error refreshing enrollments:", err);
      }
    }
  };

  const login = async (loginResponse) => {
    // Extract user object from login response (supports nested shapes)
    const user = loginResponse.user || loginResponse;

    // Ensure user id is numeric to avoid sending string/undefined to other services
    const resolvedId = user?.id ?? loginResponse?.userId ?? null;
    const numericId = resolvedId != null && Number.isFinite(Number(resolvedId)) ? Number(resolvedId) : null;

    const userData = {
      id: numericId,
      name: user?.name,
      email: user?.email,
      username: user?.username || user?.email,
      role: loginResponse?.role || user?.role,
      jwt: loginResponse?.jwt || user?.jwt,
    };

    console.log("👤 Login: Storing user data:", userData);
    setCurrentUser(userData);
    localStorage.setItem("currentUser", JSON.stringify(userData));

    // If id is missing but we have an email or JWT, try to fetch the full user record
    if (!userData.id && userData.email) {
      try {
        const resp = await axios.get(`${API_BASE}/users?email=${encodeURIComponent(userData.email)}`);
        // Backend may return an array or single object
        const payload = resp.data;
        let fetched = null;
        if (Array.isArray(payload) && payload.length > 0) fetched = payload[0];
        else if (payload && payload.id) fetched = payload;
        else if (payload && payload.users && Array.isArray(payload.users) && payload.users.length > 0) fetched = payload.users[0];

        if (fetched && Number.isFinite(Number(fetched.id))) {
          const enriched = { ...userData, id: Number(fetched.id) };
          setCurrentUser(enriched);
          localStorage.setItem("currentUser", JSON.stringify(enriched));
          console.log("👤 Login: Enriched user with id from /users lookup:", enriched);
        } else {
          console.warn("Could not resolve numeric user id from users lookup for", userData.email, payload);
        }
      } catch (err) {
        console.warn("Could not fetch full user after login:", err);
      }
    }
  };

  const logout = async () => {
    try {
      // Call backend logout service
      await authService.logout();
    } catch (error) {
      console.error("Logout error:", error);
      // Continue with local logout even if backend call fails
    }

    const unreadNotifications = notifications.filter((n) => !n.read);
    localStorage.setItem(
      `notifications_${currentUser.id}`,
      JSON.stringify(unreadNotifications)
    );
    setCurrentUser(null);
    localStorage.removeItem("currentUser");
    setEnrollments([]);
    setNotifications([]);
    setAnnouncementCount(0);
    toast.success("Logged out successfully");
  };

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    if (currentUser && notifications.length > 0) {
      localStorage.setItem(
        `notifications_${currentUser.id}`,
        JSON.stringify(notifications)
      );
    }
  }, [notifications, currentUser]);

  // Helper function to create a notification
  const createNotification = async (
    userId,
    type,
    title,
    message,
    relatedEntityId = null,
    relatedEntityType = null
  ) => {
    try {
      const newNotification = {
        user_id: userId,
        type,
        title,
        message,
        related_entity_id: relatedEntityId,
        related_entity_type: relatedEntityType,
        read: false,
        timestamp: new Date().toISOString(),
        created_by: currentUser?.id || null,
      };

      const response = await axios.post(
        `${API_BASE}/notifications`,
        newNotification
      );

      // If this notification is for the current user, add it to local state
      if (userId === currentUser?.id) {
        setNotifications((prev) => [response.data, ...prev]);
      }

      return response.data;
    } catch (err) {
      console.error("Error creating notification:", err);
    }
  };

  // Helper function to fetch notifications for current user
  const fetchNotifications = useCallback(async () => {
    if (!currentUser?.id) return;

    try {
      const response = await axios.get(
        `${API_BASE}/notifications?userId=${currentUser.id}`
      );
      const userNotifications =
        response.data.notifications || response.data || [];
      setNotifications(userNotifications);

      // Update announcement count (for unread announcements)
      const unreadCount = userNotifications.filter(
        (n) => !n.read && n.type === "announcement"
      ).length;
      setAnnouncementCount(unreadCount);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  }, [currentUser?.id]);

  // Fetch notifications on mount and when user changes
  useEffect(() => {
    if (currentUser?.id) {
      fetchNotifications();
    }
  }, [currentUser?.id, fetchNotifications]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        login,
        logout,
        enrollments,
        setEnrollments,
        refreshEnrollments,
        notifications,
        setNotifications,
        fetchNotifications,
        createNotification,
        announcementCount,
        setAnnouncementCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export { AppContext };

export const useAppContext = () => {
  return useContext(AppContext);
};

// announcement and progress successfully added
