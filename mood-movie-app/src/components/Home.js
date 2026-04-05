import React, { useEffect, useState, useCallback } from "react";
import MovieCard from "./MovieCard";
import TrendingCarousel from "./TrendingCarousel";
import MoodSelector from "./MoodSelector";
import { apiUrl } from "../apiBase";
import { fetchTmdbViaBackendOrDirect } from "../tmdbClient";

const Home = ({ isLoggedIn }) => {
  const [movies, setMovies] = useState(() => {
    try {
      const saved = sessionStorage.getItem("lastMoodResults");
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Explainability metadata
  const [detectedMood, setDetectedMood] = useState(() => {
    return sessionStorage.getItem("lastDetectedMood") || null;
  });

  const fetchPopularMovies = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setDetectedMood(null);

      const data = await fetchTmdbViaBackendOrDirect("/api/tmdb/popular", "/movie/popular");
      if (data.success === false || (data.status_code && !Array.isArray(data.results))) {
        setError(data.status_message || "Failed to load movies");
        setMovies([]);
        return;
      }
      setMovies(Array.isArray(data.results) ? data.results : []);
    } catch {
      setError("Failed to load movies");
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let persisted = [];
    try {
      const saved = sessionStorage.getItem("lastMoodResults");
      if (saved) {
        const p = JSON.parse(saved);
        if (Array.isArray(p) && p.length > 0) persisted = p;
      }
    } catch {
      /* ignore */
    }
    if (persisted.length === 0) {
      fetchPopularMovies();
    }
  }, [fetchPopularMovies]);

  // NLP Smart Recommendation
  const fetchSmartMovies = async (moodText) => {
    try {
      setLoading(true);
      setError(null);
      setDetectedMood(null);

      const res = await fetch(apiUrl(`/api/recommend/smart?text=${encodeURIComponent(moodText)}`));
      if (!res.ok) throw new Error("Recommendation failed");
      const data = await res.json();
      
      setMovies(data.movies || []);
      setDetectedMood(data.moodDetected);

      // Persist to session storage so it survives navigating back
      sessionStorage.setItem("lastMoodResults", JSON.stringify(data.movies || []));
      if (data.moodDetected) {
        sessionStorage.setItem("lastDetectedMood", data.moodDetected);
      } else {
        sessionStorage.removeItem("lastDetectedMood");
      }
    } catch (err) {
      setError("Failed to fetch smart recommendations");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Premium Hero Section */}
      <div className="hero-section">
        <h1>{isLoggedIn ? "Find Your Next Obsession" : "Welcome To CineMatch"}</h1>
        <p>
          Discover curated movie recommendations powered by smart AI. 
          Just type how you feel.
        </p>
      </div>

      <MoodSelector onMoodSelect={fetchSmartMovies} loading={loading} />

      {detectedMood && (
        <h2 style={{ textAlign: "center", color: "var(--accent-color)" }}>
          ✨ AI Detected Mood: {detectedMood.toUpperCase()}
        </h2>
      )}

      {error && <div style={{ color: "#ef4444", textAlign: "center", padding: "20px" }}>{error}</div>}

      <div className="movie-grid">
        {loading ? (
           Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="movie-card" style={{ height: "350px", opacity: 0.5, display: "flex", justifyContent: "center", alignItems: "center" }}>
              <div className="pulse-glow" style={{ width: "40px", height: "40px", borderRadius: "50%", background: "var(--accent-color)" }}></div>
            </div>
           ))
        ) : movies.length > 0 ? (
          movies.map((movie) => <MovieCard key={movie.id} movie={movie} />)
        ) : (
          <p style={{ textAlign: "center", width: "100%", color: "var(--text-secondary)", marginTop: "40px" }}>
            No movies found.
          </p>
        )}
      </div>

      <TrendingCarousel />
    </div>
  );
};

export default Home;