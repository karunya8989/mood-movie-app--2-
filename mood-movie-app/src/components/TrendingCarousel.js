import React, { useEffect, useState } from "react";
import MovieCard from "./MovieCard";
import { fetchTmdbViaBackendOrDirect } from "../tmdbClient";

const TrendingCarousel = () => {
  const [trending, setTrending] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchTmdbViaBackendOrDirect(
          "/api/tmdb/trending",
          "/trending/movie/week"
        );
        setTrending((data.results || []).slice(0, 10));
      } catch {
        setTrending([]);
      }
    };
    load();
  }, []);

  return (
    <div className="trending-section">
      <h2 style={{ paddingLeft: '20px' }}>🔥 Trending This Week</h2>
      <div 
        className="carousel-container" 
        style={{
          display: 'flex', 
          overflowX: 'auto', 
          gap: '20px', 
          padding: '20px',
          scrollSnapType: 'x mandatory',
          paddingBottom: '40px',
          alignItems: 'stretch'
        }}
      >
        {trending.map(movie => (
          <div key={movie.id} style={{ scrollSnapAlign: 'start', flexShrink: 0, width: '220px', display: 'flex' }}>
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrendingCarousel;
