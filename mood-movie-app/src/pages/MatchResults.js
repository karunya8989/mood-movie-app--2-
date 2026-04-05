import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import MovieCard from "../components/MovieCard";
import { fetchTmdbViaBackendOrDirect } from "../tmdbClient";

const MatchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const matches = location.state?.matches || [];
  
  const [topRated, setTopRated] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (matches.length === 0) {
      const fetchBestPicks = async () => {
        setLoading(true);
        try {
          const data = await fetchTmdbViaBackendOrDirect("/api/tmdb/popular", "/movie/top_rated?language=en-US&page=1");
          if (data && data.results) {
            setTopRated(data.results.slice(0, 10)); // Grab top 10 best picks
          }
        } catch (e) {
          console.error("Failed to fetch best picks fallback");
        } finally {
          setLoading(false);
        }
      };
      fetchBestPicks();
    }
  }, [matches.length]);

  if (matches.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "60px 5%", minHeight: "80vh" }}>
        <h1 style={{ color: "var(--text-primary)", fontSize: "3rem", marginBottom: "20px" }}>No common matches, showing best picks 🌟</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.2rem", marginBottom: "40px" }}>
          You couldn't agree, so here are some critically acclaimed movies instead!
        </p>
        
        {loading ? (
             <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "200px" }}>
                <div className="pulse-glow" style={{ width: "40px", height: "40px", borderRadius: "50%", background: "var(--accent-color)" }}></div>
             </div>
        ) : (
            <div className="movie-grid">
               {topRated.map(movie => <MovieCard key={movie.id} movie={movie} />)}
            </div>
        )}

        <button className="secondary-btn" onClick={() => navigate('/match-and-watch')} style={{ marginTop: "40px" }}>Restart Match & Watch</button>
      </div>
    );
  }

  const topMatch = matches[0];
  const otherMatches = matches.slice(1);

  return (
    <div style={{ padding: "60px 5%", minHeight: "80vh", textAlign: "center" }}>
      <h1 style={{ color: "#ffffff", fontSize: "3.5rem", marginBottom: "10px" }}>
        Tonight's Pick 🏆
      </h1>
      <p style={{ color: "var(--text-secondary)", fontSize: "1.2rem", marginBottom: "40px" }}>
        You both gave this a major thumbs up!
      </p>

      <div style={{ display: "flex", justifyContent: "center", marginBottom: "60px" }}>
        <div style={{ 
            transform: "scale(1.1)", 
            boxShadow: "0 0 50px rgba(16, 185, 129, 0.3)",
            borderRadius: "var(--card-radius)",
            border: "2px solid #10b981"
        }}>
            <MovieCard movie={topMatch} />
        </div>
      </div>

      {otherMatches.length > 0 && (
        <>
            <h3 style={{ color: "var(--text-primary)", fontSize: "1.8rem", marginBottom: "30px" }}>Alternative Matches ({otherMatches.length})</h3>
            <div className="movie-grid">
                {otherMatches.map(m => <MovieCard key={m.id} movie={m} />)}
            </div>
        </>
      )}

      <button className="secondary-btn" onClick={() => navigate('/match-and-watch')} style={{ marginTop: "40px" }}>Play Again</button>
    </div>
  );
};

export default MatchResults;
