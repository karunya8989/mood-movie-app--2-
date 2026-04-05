import React, { useEffect, useState } from "react";
import MovieCard from "./MovieCard";
import { fetchTmdbViaBackendOrDirect } from "../tmdbClient";

function LatestMovies() {
  const [latest, setLatest] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchTmdbViaBackendOrDirect(
          "/api/tmdb/now-playing",
          "/movie/now_playing"
        );
        setLatest(data.results || []);
      } catch {
        setLatest([]);
      }
    };
    load();
  }, []);

  return (
    <div>
      <h2 className="section-title">🔥 Latest Releases</h2>
      <div className="movie-container">
        {latest.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </div>
  );
}

export default LatestMovies;