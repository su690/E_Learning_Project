import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AppContext } from "../../../shared/context/AppContext";
import { userService } from "../../../services/userManagementService";

const EditProfile = () => {
  const navigate = useNavigate();
  const { currentUser, login, logout } = useContext(AppContext);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    bio: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigate("/");
      return;
    }

    // Initialize form with current user data
    setFormData({
      name: currentUser.name || "",
      email: currentUser.email || "",
      bio: currentUser.bio || "",
    });
  }, [currentUser, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData({
      ...passwordData,
      [name]: value,
    });
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special char
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }

    if (!formData.email.trim()) {
      toast.error("Email is required");
      return;
    }

    if (!validateEmail(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setLoading(true);

    try {
      // Update user
      const updatedUser = {
        ...currentUser,
        name: formData.name.trim(),
        email: formData.email.trim(),
        bio: formData.bio.trim(),
      };

      const result = await userService.updateUser(currentUser.id, updatedUser);

      if (result.success) {
        // Update context and localStorage
        login(updatedUser);
        toast.success(result.message || "Profile updated successfully!");
        navigate("/profile");
      } else {
        toast.error(
          result.message || "Failed to update profile. Please try again."
        );
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      toast.error(err.message || "Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();

    // Validation
    if (!passwordData.currentPassword) {
      toast.error("Current password is required");
      return;
    }

    if (!passwordData.newPassword) {
      toast.error("New password is required");
      return;
    }

    if (!passwordData.confirmPassword) {
      toast.error("Please confirm your new password");
      return;
    }

    // Verify current password
    if (passwordData.currentPassword !== currentUser.password) {
      toast.error("Current password is incorrect");
      return;
    }

    // Validate new password
    if (!validatePassword(passwordData.newPassword)) {
      toast.error(
        "Password must be at least 8 characters with uppercase, lowercase, number, and special character"
      );
      return;
    }

    // Check if passwords match
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    // Check if new password is same as current
    if (passwordData.newPassword === passwordData.currentPassword) {
      toast.error("New password must be different from current password");
      return;
    }

    setChangingPassword(true);

    try {
      // Update user with new password
      const updatedUser = {
        ...currentUser,
        password: passwordData.newPassword,
      };

      const result = await userService.updateUser(currentUser.id, updatedUser);

      if (result.success) {
        // Update context and localStorage
        login(updatedUser);
        toast.success(result.message || "Password changed successfully!");

        // Reset password form
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setShowPasswordSection(false);
      } else {
        toast.error(
          result.message || "Failed to change password. Please try again."
        );
      }
    } catch (err) {
      console.error("Error changing password:", err);
      toast.error(
        err.message || "Failed to change password. Please try again."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    // Validate currentUser exists and has ID
    if (!currentUser || !currentUser.id) {
      console.error(
        "❌ Cannot delete account: currentUser or currentUser.id is missing",
        currentUser
      );
      toast.error("Unable to delete account. Please refresh and try again.");
      return;
    }

    console.log("🗑️ Starting account deletion for user:", currentUser.id);

    const confirmed = window.confirm(
      "⚠️ WARNING: This will permanently delete your account and all associated data. This action cannot be undone. Are you absolutely sure?"
    );

    if (!confirmed) {
      console.log("⚠️ Account deletion cancelled at first prompt");
      return;
    }

    const doubleConfirm = window.confirm(
      "This is your last chance. Type 'DELETE' in the next prompt to confirm account deletion."
    );

    if (!doubleConfirm) {
      console.log("⚠️ Account deletion cancelled at second prompt");
      return;
    }

    const finalConfirmation = prompt(
      'Type "DELETE" to permanently delete your account:'
    );

    if (finalConfirmation !== "DELETE") {
      console.log(
        "⚠️ Account deletion cancelled - incorrect confirmation text:",
        finalConfirmation
      );
      toast.info("Account deletion cancelled");
      return;
    }

    console.log("✅ All confirmations passed, proceeding with deletion...");

    try {
      // Delete user account using the userService
      console.log(`🗑️ Deleting user account ${currentUser.id}...`);
      const result = await userService.deleteUser(currentUser.id);

      if (result.success) {
        console.log("✅ Account deletion completed successfully");
        toast.success(result.message || "Account deleted successfully");
        logout();
        navigate("/");
      } else {
        toast.error(result.message || "Failed to delete account");
      }
    } catch (err) {
      console.error("❌ Error deleting account:", err);
      console.error("Error details:", err.message);
      toast.error(err.message || "Failed to delete account");
    }
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <button
          onClick={() => navigate("/profile")}
          className="mb-4 text-purple-600 hover:text-purple-700 flex items-center gap-2"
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
          Back to Profile
        </button>
        <h1 className="text-3xl font-bold text-purple-700 mb-2">
          Edit Profile
        </h1>
        <p className="text-gray-600">
          Update your profile information and settings
        </p>
      </div>

      {/* Profile Information Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">
          Profile Information
        </h2>
        <form onSubmit={handleProfileUpdate}>
          <div className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Enter your full name"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Enter your email (any valid email)"
              />
              <p className="text-xs text-gray-500 mt-1">
                You can use any valid email address
              </p>
            </div>

            {/* Bio */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Bio (Optional)
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                rows="4"
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Tell us about yourself..."
              />
              <p className="text-xs text-gray-500 mt-1">
                {formData.bio.length}/500 characters
              </p>
            </div>

            {/* Role (Read-only) */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Role
              </label>
              <input
                type="text"
                value={currentUser.role}
                disabled
                className="w-full px-4 py-2 border rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">
                Role cannot be changed
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/profile")}
                className="px-8 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Password Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Change Password</h2>
          <button
            onClick={() => setShowPasswordSection(!showPasswordSection)}
            className="text-purple-600 hover:text-purple-700 text-sm font-medium"
          >
            {showPasswordSection ? "Hide" : "Show"}
          </button>
        </div>

        {showPasswordSection && (
          <form onSubmit={handlePasswordUpdate}>
            <div className="space-y-4">
              {/* Current Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Current Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter current password"
                  autoComplete="current-password"
                />
              </div>

              {/* New Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  New Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter new password"
                  autoComplete="new-password"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Must be 8+ characters with uppercase, lowercase, number, and
                  special character
                </p>
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Confirm New Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                />
              </div>

              {/* Submit Button */}
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
                >
                  {changingPassword ? "Changing..." : "Change Password"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPasswordData({
                      currentPassword: "",
                      newPassword: "",
                      confirmPassword: "",
                    });
                    setShowPasswordSection(false);
                  }}
                  className="px-8 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-red-700 mb-2">Danger Zone</h2>
        <p className="text-gray-700 mb-4">
          Once you delete your account, there is no going back. Please be
          certain.
        </p>
        <button
          onClick={handleDeleteAccount}
          className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold"
        >
          Delete Account
        </button>
      </div>
    </div>
  );
};

export default EditProfile;
