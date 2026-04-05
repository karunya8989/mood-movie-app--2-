import React from "react";

function ProfileDropdown({ setShowProfile, handleLogout }) {
  const userEmail = localStorage.getItem("loggedInUser");

  return (
    <div className="profile-dropdown">
      <div className="dropdown-item user-email">
        {userEmail}
      </div>
      <div className="dropdown-item" onClick={() => setShowProfile(true)}>
        👤 Profile
      </div>
      <div className="dropdown-item" onClick={handleLogout}>
        🚪 Logout
      </div>
    </div>
  );
}

export default ProfileDropdown;