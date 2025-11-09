import React, { useContext } from "react";
import { AppContext } from "../shared/context/AppContext";
import { useNavigate } from "react-router-dom";

export default function DebugUser() {
  const { currentUser, logout } = useContext(AppContext);
  const navigate = useNavigate();

  const handleFixStorage = () => {
    console.log("🔧 Attempting to fix localStorage...");
    localStorage.clear();
    console.log("✅ localStorage cleared. Please login again.");
    logout();
    navigate("/login");
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Debug User Info</h1>

      <div className="bg-white rounded-lg shadow-md p-6 mb-4">
        <h2 className="text-xl font-bold mb-3">Current User Object:</h2>
        <pre className="bg-gray-100 p-4 rounded overflow-auto">
          {JSON.stringify(currentUser, null, 2)}
        </pre>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-4">
        <h2 className="text-xl font-bold mb-3">LocalStorage Content:</h2>
        <pre className="bg-gray-100 p-4 rounded overflow-auto">
          {localStorage.getItem("currentUser") || "No user in localStorage"}
        </pre>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-4">
        <h2 className="text-xl font-bold mb-3">Validation:</h2>
        <div className="space-y-2">
          <p className={currentUser ? "text-green-600" : "text-red-600"}>
            ✓ currentUser exists: {currentUser ? "YES" : "NO"}
          </p>
          <p className={currentUser?.id ? "text-green-600" : "text-red-600"}>
            ✓ currentUser.id exists:{" "}
            {currentUser?.id ? `YES (${currentUser.id})` : "NO"}
          </p>
          <p className={currentUser?.name ? "text-green-600" : "text-red-600"}>
            ✓ currentUser.name exists:{" "}
            {currentUser?.name ? `YES (${currentUser.name})` : "NO"}
          </p>
          <p className={currentUser?.email ? "text-green-600" : "text-red-600"}>
            ✓ currentUser.email exists:{" "}
            {currentUser?.email ? `YES (${currentUser.email})` : "NO"}
          </p>
        </div>
      </div>

      <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-6 mb-4">
        <h2 className="text-xl font-bold text-yellow-800 mb-3">
          ⚠️ Problem Detected?
        </h2>
        {!currentUser?.id ? (
          <div>
            <p className="text-red-600 font-semibold mb-3">
              ❌ Your currentUser.id is missing! This will cause problems with:
            </p>
            <ul className="list-disc list-inside space-y-1 text-gray-700 mb-4">
              <li>Saving course progress</li>
              <li>Viewing certificates</li>
              <li>Deleting your account</li>
              <li>Creating enrollments</li>
            </ul>
            <p className="text-gray-700 mb-4">
              <strong>Solution:</strong> Clear your localStorage and login again
              to load the fixed login function.
            </p>
            <button
              onClick={handleFixStorage}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold"
            >
              Clear Storage & Re-login
            </button>
          </div>
        ) : (
          <p className="text-green-600 font-semibold">
            ✅ Everything looks good! Your user object is properly structured.
          </p>
        )}
      </div>

      <button
        onClick={() => navigate(-1)}
        className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
      >
        Go Back
      </button>
    </div>
  );
}
