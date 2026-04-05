import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchTmdbViaBackendOrDirect } from "../tmdbClient";

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isFocused, setIsFocused] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (query.length > 2) {
        try {
          const enc = encodeURIComponent(query);
          const data = await fetchTmdbViaBackendOrDirect(
            `/api/tmdb/search?query=${enc}`,
            `/search/movie?query=${enc}`
          );
          setResults(data.results ? data.results.slice(0, 5) : []);
        } catch (err) {
          console.error("Search failed");
        }
      } else {
        setResults([]);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const handleSelect = (id) => {
    navigate(`/movie/${id}`);
    setQuery("");
    setResults([]);
    setIsFocused(false);
  };

  return (
    <div style={{ position: "relative", width: "100%", maxWidth: "300px" }}>
      <input
        type="text"
        placeholder="Search movies..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setTimeout(() => setIsFocused(false), 200)}
        style={{
          width: "100%",
          padding: "8px 15px",
          borderRadius: "20px",
          border: "1px solid var(--glass-border)",
          background: "var(--glass-bg)",
          color: "var(--text-primary)",
          outline: "none",
          fontFamily: "var(--font-family)",
        }}
      />
      
      {isFocused && results.length > 0 && (
        <div style={{
          position: "absolute",
          top: "100%",
          left: 0,
          right: 0,
          background: "var(--card-bg)",
          border: "1px solid var(--glass-border)",
          borderRadius: "12px",
          marginTop: "10px",
          overflow: "hidden",
          boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
          zIndex: 3000
        }}>
          {results.map((movie) => (
            <div
              key={movie.id}
              onClick={() => handleSelect(movie.id)}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px",
                cursor: "pointer",
                borderBottom: "1px solid var(--glass-border)",
                transition: "background 0.2s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "var(--glass-bg)"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
            >
              <img 
                src={movie.poster_path ? `https://image.tmdb.org/t/p/w92${movie.poster_path}` : "https://via.placeholder.com/40x60"} 
                alt={movie.title}
                style={{ width: "40px", height: "60px", objectFit: "cover", borderRadius: "4px", marginRight: "10px" }}
              />
              <div>
                <h4 style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-primary)" }}>{movie.title}</h4>
                <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                  {movie.release_date?.substring(0,4)} • ⭐{movie.vote_average?.toFixed(1)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
