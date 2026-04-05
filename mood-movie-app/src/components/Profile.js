import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import MoodSelector from "./MoodSelector";
import MovieCard from "./MovieCard";
import LatestMovies from "./LatestMovies";
import { apiUrl } from "../apiBase";

const Profile = () => {
  const [recommendedMovies, setRecommendedMovies] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const username = localStorage.getItem("loggedInUser");
  const token = localStorage.getItem("token");

  useEffect(() => {
    try {
      const storedWishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
      setWishlist(storedWishlist);
    } catch {
      setWishlist([]);
    }
  }, []);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const fetchRecommendations = async (moodText) => {
    try {
      const response = await fetch(apiUrl(`/api/recommend/smart?text=${encodeURIComponent(moodText)}`));
      if (!response.ok) throw new Error("Recommendation failed");
      const data = await response.json();
      setRecommendedMovies(data.movies || []);
    } catch {
      setRecommendedMovies([]);
    }
  };

  const removeFromWishlist = (id) => {
    const updated = wishlist.filter((movie) => movie.id !== id);
    setWishlist(updated);
    localStorage.setItem("wishlist", JSON.stringify(updated));

    // Async silent push to MongoDB Cloud
    fetch(apiUrl("/api/user/sync"), {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": localStorage.getItem("token") },
      body: JSON.stringify({ wishlist: updated })
    }).catch(err => console.error("Cloud sync failed:", err));
  };

  return (
    <div style={{ background: '#0b0f19', color: '#f8fafc', minHeight: '100vh', padding: '40px 5%' }}>

      {/* 🔹 USER INFO DASHBOARD */}
      <section style={{ 
        marginBottom: "50px", 
        background: 'linear-gradient(135deg, rgba(88, 28, 135, 0.4), rgba(15, 23, 42, 0.8))',
        padding: '40px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)', backdropFilter: 'blur(15px)'
      }}>
        <h1 style={{ fontSize: '3rem', fontWeight: '900', marginBottom: '10px', color: '#fff' }}>
          Welcome back, <span style={{ color: '#a78bfa' }}>{username}</span> 👋
        </h1>
        <p style={{ fontSize: '1.2rem', color: '#cbd5e1' }}>Your personalized premium movie space.</p>
      </section>

      {/* 🔹 WISHLIST */}
      <section style={{ marginBottom: "60px" }}>
        <h2 style={{ fontSize: '2.2rem', fontWeight: '800', marginBottom: '30px', borderBottom: '2px solid rgba(255,255,255,0.05)', paddingBottom: '15px' }}>
          My Wishlist ❤️
        </h2>

        {wishlist.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '16px' }}>
            <p style={{ fontSize: '1.2rem', color: '#94a3b8' }}>Your wishlist is empty. Start exploring and hearting movies!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '35px' }}>
            {wishlist.map((movie) => (
              <div key={movie.id} style={{ position: 'relative' }}>
                <MovieCard movie={movie} />
                <button
                  onClick={() => removeFromWishlist(movie.id)}
                  style={{
                    position: "absolute", top: "15px", left: "15px", zIndex: 10,
                    background: "rgba(225, 29, 72, 0.8)", border: "1px solid rgba(255,255,255,0.2)",
                    padding: "8px 16px", borderRadius: "12px", color: "white", fontWeight: 'bold',
                    cursor: "pointer", backdropFilter: "blur(5px)", boxShadow: '0 4px 15px rgba(225, 29, 72, 0.5)',
                    transition: 'transform 0.2s, background 0.2s'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; e.currentTarget.style.background = '#e11d48'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.background = 'rgba(225, 29, 72, 0.8)'; }}
                >
                  ✖ Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 🔹 MOOD SELECTOR */}
      <section style={{ marginBottom: "60px", padding: '30px', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '20px' }}>Select Your Mood 🎭</h2>
        <MoodSelector onMoodSelect={fetchRecommendations} />
      </section>

      {/* 🔹 RECOMMENDATIONS */}
      {recommendedMovies.length > 0 && (
        <section style={{ marginBottom: "60px" }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: '800', marginBottom: '30px' }}>Tailored For You</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '35px' }}>
            {recommendedMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </section>
      )}

      {/* 🔹 Latest Movies */}
      <LatestMovies />

    </div>
  );
};

export default Profile;