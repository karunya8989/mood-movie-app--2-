import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import WatchProviders from "./WatchProviders";
import { apiUrl } from "../apiBase";
import { TMDB_IMG_W1280, TMDB_IMG_W500 } from "../tmdb";
import { fetchTmdbViaBackendOrDirect } from "../tmdbClient";

function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();

  const prevMovie = location.state?.fetchedMovie || null;

  const [movie, setMovie] = useState(prevMovie);
  const [trailerKey, setTrailerKey] = useState("");
  const [userRating, setUserRating] = useState(0);
  const [loading, setLoading] = useState(!prevMovie);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (!prevMovie) setLoading(true);
    setError(null);
    setTrailerKey("");

    if (!id || !/^\d+$/.test(String(id))) {
      setError("Invalid movie link.");
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }

    (async () => {
      try {
        const movieData = await fetchTmdbViaBackendOrDirect(
          `/api/tmdb/movie/${id}`,
          `/movie/${id}`
        );
        const videoData = await fetchTmdbViaBackendOrDirect(
          `/api/tmdb/movie/${id}/videos`,
          `/movie/${id}/videos`
        );

        if (cancelled) return;

        if (movieData.success === false || movieData.id == null) {
          setError(
            movieData.status_message || movieData.errors?.[0] || "Could not load this movie."
          );
          setLoading(false);
          return;
        }

        setMovie(movieData);

        const results = videoData.results || [];
        const trailer = results.find(
          (video) => video.type === "Trailer" && video.site === "YouTube"
        );
        if (trailer) {
          setTrailerKey(trailer.key);
        }

        try {
          const ratings = JSON.parse(localStorage.getItem("movieRatings")) || {};
          if (ratings[id]) {
            setUserRating(ratings[id]);
          }
        } catch {
          /* ignore corrupt localStorage */
        }
      } catch {
        if (!cancelled) {
          setError("Network error while loading the movie.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleRate = (rating) => {
    const loggedInUser = localStorage.getItem("loggedInUser");
    if (!loggedInUser) {
      addToast("🔒 Please login to rate movies!", "error");
      return;
    }

    const ratings = JSON.parse(localStorage.getItem("movieRatings")) || {};
    ratings[id] = rating;
    localStorage.setItem("movieRatings", JSON.stringify(ratings));
    setUserRating(rating);
    addToast(`⭐ Rated ${rating} stars!`, "success");

    fetch(apiUrl("/api/user/sync"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: localStorage.getItem("token") },
      body: JSON.stringify({ ratings }),
    }).catch((err) => console.error("Cloud sync failed:", err));
  };

  if (loading) {
    return (
      <div
        style={{
          background: "#0b0f19",
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <h2 style={{ color: "#8b5cf6", animation: "pulse 1.5s infinite" }}>
          Loading Cinematic Experience...
        </h2>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div
        style={{
          background: "#0b0f19",
          minHeight: "100vh",
          color: "#f8fafc",
          padding: "40px 5%",
        }}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          style={{
            background: "rgba(255,255,255,0.05)",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.1)",
            padding: "12px 24px",
            borderRadius: "12px",
            cursor: "pointer",
            marginBottom: "24px",
          }}
        >
          ⬅ Back
        </button>
        <p style={{ color: "#f87171", fontSize: "1.2rem" }}>{error || "Something went wrong."}</p>
      </div>
    );
  }

  const posterSrc = movie.poster_path
    ? `${TMDB_IMG_W500}${movie.poster_path}`
    : "https://via.placeholder.com/350x525?text=No+Poster";

  return (
    <div
      style={{
        background: "#0b0f19",
        color: "#f8fafc",
        minHeight: "100vh",
        padding: "40px 5%",
        position: "relative",
      }}
    >
      {movie.backdrop_path ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "500px",
            backgroundImage: `url(${TMDB_IMG_W1280}${movie.backdrop_path})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "blur(30px) opacity(0.3)",
            zIndex: 0,
            pointerEvents: "none",
          }}
        />
      ) : null}

      <div style={{ position: "relative", zIndex: 1 }}>
        <button
          type="button"
          onClick={() => navigate(-1)}
          style={{
            background: "rgba(255,255,255,0.05)",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.1)",
            padding: "12px 24px",
            borderRadius: "12px",
            cursor: "pointer",
            marginBottom: "30px",
            backdropFilter: "blur(10px)",
            fontSize: "1rem",
            fontWeight: "bold",
            transition: "all 0.2s",
            boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
        >
          ⬅ Back to Discover
        </button>

        <div
          style={{
            display: "flex",
            gap: "50px",
            background: "linear-gradient(135deg, rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.4))",
            borderRadius: "24px",
            padding: "40px",
            border: "1px solid rgba(255,255,255,0.05)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
            backdropFilter: "blur(20px)",
            flexWrap: "wrap",
          }}
        >
          <img
            src={posterSrc}
            alt={movie.title || "Movie"}
            style={{
              width: "350px",
              borderRadius: "16px",
              boxShadow: "0 15px 40px rgba(0,0,0,0.6)",
              objectFit: "cover",
            }}
          />

          <div style={{ flex: 1, minWidth: "300px", display: "flex", flexDirection: "column" }}>
            <h1
              style={{
                fontSize: "3.5rem",
                fontWeight: "900",
                marginBottom: "10px",
                textShadow: "0 4px 15px rgba(0,0,0,0.8)",
                letterSpacing: "-1px",
              }}
            >
              {movie.title}
            </h1>

            <p
              style={{
                fontSize: "1.4rem",
                color: "#fbbf24",
                fontWeight: "800",
                marginBottom: "15px",
                textShadow: "0 0 10px rgba(251,191,36,0.3)",
              }}
            >
              🌟 {movie.vote_average != null ? movie.vote_average.toFixed(1) : "—"} / 10
            </p>

            <div style={{ display: "flex", gap: "10px", marginBottom: "25px", flexWrap: "wrap" }}>
              {movie.genres?.map((g) => (
                <span
                  key={g.id}
                  style={{
                    background: "rgba(99, 102, 241, 0.15)",
                    color: "#818cf8",
                    padding: "6px 16px",
                    borderRadius: "20px",
                    fontWeight: "700",
                    fontSize: "0.9rem",
                    border: "1px solid rgba(99, 102, 241, 0.3)",
                  }}
                >
                  {g.name}
                </span>
              ))}
            </div>

            <p
              style={{
                fontSize: "1.15rem",
                color: "#cbd5e1",
                lineHeight: "1.8",
                marginBottom: "30px",
              }}
            >
              {movie.overview || "No overview available."}
            </p>

            <p style={{ color: "#94a3b8", marginBottom: "20px", fontSize: "1.1rem" }}>
              <strong>Release Date:</strong>{" "}
              {movie.release_date
                ? new Date(movie.release_date).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "Unknown"}
            </p>

            <div style={{ marginTop: "10px", marginBottom: "30px" }}>
              <WatchProviders movieId={movie.id} movieTitle={movie.title} />
            </div>

            <div
              style={{
                marginTop: "auto",
                padding: "25px",
                background: "rgba(0,0,0,0.3)",
                borderRadius: "16px",
                border: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              <p style={{ fontSize: "1.2rem", fontWeight: "bold", marginBottom: "15px" }}>
                Rate this Masterpiece:
              </p>
              <div style={{ display: "flex", gap: "15px" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleRate(star)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") handleRate(star);
                    }}
                    style={{
                      cursor: "pointer",
                      fontSize: "45px",
                      color: star <= userRating ? "#fbbf24" : "#334155",
                      transition: "all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                      textShadow:
                        star <= userRating ? "0 0 25px rgba(251, 191, 36, 0.8)" : "none",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.2)")}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {trailerKey ? (
          <div style={{ marginTop: "50px" }}>
            <h2 style={{ fontSize: "2rem", fontWeight: "800", marginBottom: "25px", color: "#fff" }}>
              Official Trailer
            </h2>
            <div
              style={{
                borderRadius: "24px",
                overflow: "hidden",
                boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
                border: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              <iframe
                width="100%"
                height="600"
                src={`https://www.youtube.com/embed/${trailerKey}?vq=hd1080`}
                title="Trailer"
                frameBorder="0"
                allowFullScreen
                style={{ display: "block" }}
              />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default MovieDetail;
