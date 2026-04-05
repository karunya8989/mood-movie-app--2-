import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { useToast } from "../context/ToastContext";
import WatchProviders from "./WatchProviders";
import { apiUrl } from "../apiBase";
import { TMDB_IMG_W500 } from "../tmdb";
import { fetchTmdbViaBackendOrDirect } from "../tmdbClient";

const IMG_URL = TMDB_IMG_W500;

const GENRE_MAP = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance", 878: "Sci-Fi", 10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western"
};

const MovieCard = ({ movie, showExplanation }) => {
  const navigate = useNavigate();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trailerKey, setTrailerKey] = useState(null);
  const { addToast } = useToast();

  useEffect(() => {
    try {
      const existing = JSON.parse(localStorage.getItem("wishlist")) || [];
      const found = existing.find((m) => m.id === movie.id);
      setIsWishlisted(!!found);
    } catch {
      setIsWishlisted(false);
    }
  }, [movie.id]);

  const handleWishlist = (e) => {
    e.stopPropagation();

    const loggedInUser = localStorage.getItem("loggedInUser");
    if (!loggedInUser) {
      addToast("🔒 Please login to add movies to your wishlist!", "error");
      return;
    }

    let updated;
    let existing = [];
    try {
      existing = JSON.parse(localStorage.getItem("wishlist")) || [];
    } catch {
      existing = [];
    }
    
    if (isWishlisted) {
      updated = existing.filter((m) => m.id !== movie.id);
      setIsWishlisted(false);
      addToast("💔 Removed from wishlist", "info");
    } else {
      existing.push(movie);
      updated = existing;
      setIsWishlisted(true);
      addToast("💖 Added to wishlist!", "success");
    }

    localStorage.setItem("wishlist", JSON.stringify(updated));

    // Async silent push to MongoDB Cloud
    fetch(apiUrl("/api/user/sync"), {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": loggedInUser ? localStorage.getItem("token") : "" },
      body: JSON.stringify({ wishlist: updated })
    }).catch(err => console.error("Cloud sync failed:", err));
  };

  const handleQuickView = async (e) => {
    e.stopPropagation();
    try {
      const data = await fetchTmdbViaBackendOrDirect(
        `/api/tmdb/movie/${movie.id}/videos`,
        `/movie/${movie.id}/videos`
      );
      const trailer = (data.results || []).find(
        (v) => v.type === "Trailer" && v.site === "YouTube"
      );
      
      if (trailer) {
        setTrailerKey(trailer.key);
        setIsModalOpen(true);
      } else {
        addToast("No trailer available for this movie 😢", "info");
      }
    } catch (err) {
      addToast("Error loading trailer", "error");
    }
  };

  return (
    <>
      <div
        className="premium-movie-card"
        onClick={() => navigate(`/movie/${movie.id}`, { state: { fetchedMovie: movie } })}
        style={{
          width: '100%',
          borderRadius: '20px',
          overflow: 'hidden',
          backgroundColor: '#0f172a',
          cursor: 'pointer',
          position: 'relative',
          boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
          transition: 'all 0.4s ease-in-out',
          border: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          flexDirection: 'column',
          height: '100%'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.05)";
          e.currentTarget.style.boxShadow =
            "0 25px 50px rgba(139, 92, 246, 0.2), 0 0 20px rgba(255,255,255,0.05)";
          const overlay = e.currentTarget.querySelector(".card-overlay");
          if (overlay) overlay.style.opacity = "1";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0) scale(1)";
          e.currentTarget.style.boxShadow = "0 10px 40px rgba(0,0,0,0.6)";
          const overlay = e.currentTarget.querySelector(".card-overlay");
          if (overlay) overlay.style.opacity = "0";
        }}
      >
        <div style={{ position: 'relative', paddingTop: '150%', overflow: 'hidden' }}>
          <img
            src={movie.poster_path ? `${IMG_URL}${movie.poster_path}` : "https://via.placeholder.com/300x450?text=No+Image"}
            alt={movie.title}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />

          {/* Seamless dark gradient base */}
          <div style={{
            position: 'absolute', bottom: '0', left: '0', right: '0',
            background: 'linear-gradient(to top, #0f172a 0%, rgba(15,23,42,0.8) 20%, transparent 100%)',
            height: '40%', pointerEvents: 'none'
          }}></div>

          {/* Explainability Badge (Only shows if it's an AI recommendation) */}
          {movie.matchScore && (
            <div style={{
              position: 'absolute', top: '15px', left: '15px',
              background: 'rgba(236, 72, 153, 0.9)', backdropFilter: 'blur(10px)',
              padding: '6px 14px', borderRadius: '12px', color: '#fff',
              fontWeight: '900', fontSize: '0.9rem',
              boxShadow: '0 4px 15px rgba(236, 72, 153, 0.5)',
              zIndex: 10
            }} title={movie.matchReason}>
              ✨ {movie.matchScore}% Match
            </div>
          )}

          {/* Rating Badge */}
          <div style={{
            position: 'absolute', top: '15px', right: '15px',
            background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)',
            padding: '6px 14px', borderRadius: '12px', color: '#fbbf24',
            fontWeight: '900', fontSize: '1rem', border: '1px solid rgba(251,191,36,0.3)',
            boxShadow: '0 4px 15px rgba(0,0,0,0.5)', zIndex: 10
          }}>
            🌟 {movie.vote_average ? movie.vote_average.toFixed(1) : 'NR'}
          </div>

          {/* Hover Overlay containing Actionable Buttons */}
          <div 
            className="card-overlay"
            style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(15,23,42,0.98) 0%, rgba(15,23,42,0.6) 100%)',
              opacity: 0, transition: 'opacity 0.4s ease',
              display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '20px', padding: '20px',
              backdropFilter: 'blur(3px)'
            }}
          >
             <button
              onClick={handleQuickView}
              style={{
                width: '100%', padding: '14px', borderRadius: '14px', fontWeight: '800', color: 'white',
                background: 'linear-gradient(135deg, #3b82f6, #6366f1)', border: 'none', cursor: 'pointer', fontSize: '1.05rem', 
                boxShadow: '0 10px 25px rgba(59, 130, 246, 0.4)', transition: 'transform 0.2s', textTransform: 'uppercase', letterSpacing: '1px'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              ▶ Play Trailer
            </button>
            <button
              onClick={handleWishlist}
              style={{
                width: '100%', padding: '14px', borderRadius: '14px', fontWeight: '800', color: 'white', textTransform: 'uppercase', letterSpacing: '1px',
                background: isWishlisted ? 'linear-gradient(135deg, #e11d48, #be123c)' : 'rgba(255,255,255,0.05)',
                border: isWishlisted ? 'none' : '1px solid rgba(255,255,255,0.2)', cursor: 'pointer', fontSize: '1.05rem', 
                backdropFilter: 'blur(5px)', transition: 'all 0.2s', boxShadow: isWishlisted ? '0 10px 25px rgba(225, 29, 72, 0.4)' : 'none'
              }}
              onMouseEnter={e => !isWishlisted && (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
              onMouseLeave={e => !isWishlisted && (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
            >
              {isWishlisted ? "❤️ In Wishlist" : "🤍 Add to List"}
            </button>
          </div>
        </div>

        {/* Text and Details Container beneath the poster */}
        <div style={{ padding: '0 20px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 5, marginTop: '-25px' }}>
          <h4 style={{ 
            fontSize: '1.3rem', fontWeight: '800', marginBottom: '12px', color: '#f8fafc', 
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            textShadow: '0 2px 5px rgba(0,0,0,0.8)'
          }}>
            {movie.title}
          </h4>

          {/* Genre Pill Tags */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '15px' }}>
            {movie.genre_ids?.slice(0, 3).map(id => (
              <span key={id} style={{
                background: 'rgba(56, 189, 248, 0.1)', color: '#7dd3fc',
                border: '1px solid rgba(56, 189, 248, 0.2)',
                padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '0.5px'
              }}>
                {GENRE_MAP[id] || "Genre"}
              </span>
            ))}
          </div>

          {/* AI Explanation */}
          {showExplanation && movie.explanation && (
             <div style={{
                marginBottom: '15px', 
                padding: '10px', 
                background: 'rgba(139, 92, 246, 0.15)', 
                borderLeft: '3px solid #8b5cf6',
                borderRadius: '6px',
                color: 'var(--text-secondary)', 
                fontSize: '0.85rem',
                lineHeight: '1.4'
             }}>
                💡 <span style={{ color: '#c4b5fd', fontWeight: 'bold' }}>Why this?</span> {movie.explanation}
             </div>
          )}

          <div style={{ marginTop: 'auto' }}>
            {/* Very Compact Provider Icons Inline */}
            <WatchProviders movieId={movie.id} movieTitle={movie.title} compact={true} />
          </div>
        </div>
      </div>

      {isModalOpen && createPortal(
        <div className="modal-overlay" onClick={(e) => { e.stopPropagation(); setIsModalOpen(false); }}>
          <div className="modal-card" style={{ maxWidth: '800px', width: '90%' }} onClick={e => e.stopPropagation()}>
             <button className="close-btn" style={{ zIndex: 100 }} onClick={() => setIsModalOpen(false)}>✖</button>
             <h3 style={{ marginBottom: '20px', fontSize: '1.5rem', fontWeight: '800' }}>{movie.title} - Official Trailer</h3>
             <iframe 
                width="100%" height="450" style={{ borderRadius: '16px', backgroundColor: 'black', boxShadow: '0 20px 40px rgba(0,0,0,0.6)' }}
                src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`} title="Trailer" frameBorder="0" allowFullScreen
             ></iframe>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default MovieCard;