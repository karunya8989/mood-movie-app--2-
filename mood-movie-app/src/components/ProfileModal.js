import React, { useEffect, useState } from "react";

function ProfileModal({ setShowProfile, setIsLoggedIn }) {
  const userEmail = localStorage.getItem("loggedInUser");

  const [favorites, setFavorites] = useState([]);
  const [watchLater, setWatchLater] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [counts, setCounts] = useState({ fav: 0, watch: 0, done: 0 });

  useEffect(() => {
    const fav = JSON.parse(localStorage.getItem(`${userEmail}_favorites`)) || [];
    const watch = JSON.parse(localStorage.getItem(`${userEmail}_watchLater`)) || [];
    const done = JSON.parse(localStorage.getItem(`${userEmail}_completed`)) || [];

    setFavorites(fav);
    setWatchLater(watch);
    setCompleted(done);

    // Animate counters
    animateCount("fav", fav.length);
    animateCount("watch", watch.length);
    animateCount("done", done.length);
  }, [userEmail]);

  const animateCount = (type, target) => {
    let start = 0;
    const interval = setInterval(() => {
      start++;
      setCounts(prev => ({ ...prev, [type]: start }));
      if (start >= target) clearInterval(interval);
    }, 100);
  };

  const handleLogout = () => {
    localStorage.removeItem("loggedInUser");
    setIsLoggedIn(false);
    setShowProfile(false);
  };

  const renderSection = (title, list) => (
    <div className="profile-section">
      <h3>{title}</h3>
      {list.length === 0 ? (
        <p className="empty-text">No movies added</p>
      ) : (
        <div className="profile-grid">
          {list.map((movie, index) => (
            <div key={index} className="profile-movie">
              <img src={movie.image} alt={movie.title} />
              <p>{movie.title}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // Mood-based simple suggestion
  const moodSuggestion = completed.length > 2 
    ? "You seem to enjoy watching movies frequently 🎬"
    : "Start exploring more movies based on your mood! 😊";

  return (
    <div className="modal-overlay">
      <div className="modal-card animate-modal scrollable">

        <button className="close-btn" onClick={() => setShowProfile(false)}>
          ✖
        </button>

        {/* AVATAR */}
        <div className="profile-avatar">
          {userEmail?.charAt(0).toUpperCase()}
        </div>

        <h2>{userEmail}</h2>

        {/* STATISTICS DASHBOARD */}
        <div className="stats-dashboard">
          <div className="stat-box">
            <h4>Favorites</h4>
            <p>{counts.fav}</p>
          </div>
          <div className="stat-box">
            <h4>Watch Later</h4>
            <p>{counts.watch}</p>
          </div>
          <div className="stat-box">
            <h4>Completed</h4>
            <p>{counts.done}</p>
          </div>
        </div>

        <hr />

        {renderSection("⭐ Favorites", favorites)}
        {renderSection("📺 Watch Later", watchLater)}
        {renderSection("✅ Completed", completed)}

        {/* MOOD RECOMMENDATION */}
        <div className="mood-recommend">
          <h3>🎯 Mood Insight</h3>
          <p>{moodSuggestion}</p>
        </div>

        <button onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
}

export default ProfileModal;