import React from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../../../shared/context/AppContext";
import { IoNotificationsOutline } from "react-icons/io5";

const NotificationIcon = ({ count }) => {
  const { currentUser } = useAppContext();
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/notifications");
  };

  if (!currentUser) return null;

  const displayCount = count || 0;

  return (
    <button
      onClick={handleClick}
      className="relative p-2 text-gray-600 hover:text-purple-600 focus:outline-none transition-colors"
      title={`Notifications ${
        displayCount > 0 ? `(${displayCount} unread)` : ""
      }`}
    >
      <IoNotificationsOutline className="h-6 w-6" />
      {displayCount > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse shadow-md">
          {displayCount > 9 ? "9+" : displayCount}
        </span>
      )}
    </button>
  );
};

export default NotificationIcon;
