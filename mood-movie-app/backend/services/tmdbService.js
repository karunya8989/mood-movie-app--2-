const TMDB_API_KEY =
  process.env.TMDB_API_KEY ||
  process.env.REACT_APP_TMDB_API_KEY ||
  "d7aec24799fdd86ba1533cc08e88a726";
const TMDB_BASE_URL = "https://api.tmdb.org/3";

// Simple in-memory cache to reduce TMDB API calls
const cache = new Map();
const CACHE_TTL = 1000 * 60 * 15; // 15 minutes

const fetchFromTMDB = async (endpoint, cacheKey = null) => {
  if (cacheKey && cache.has(cacheKey)) {
    const cachedData = cache.get(cacheKey);
    if (Date.now() - cachedData.timestamp < CACHE_TTL) {
      return cachedData.data;
    }
    cache.delete(cacheKey);
  }

  const separator = endpoint.includes("?") ? "&" : "?";
  const url = `${TMDB_BASE_URL}${endpoint}${separator}api_key=${TMDB_API_KEY}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`TMDB API Error: ${response.status}`);
  }
  
  const data = await response.json();
  
  if (cacheKey) {
    cache.set(cacheKey, { data, timestamp: Date.now() });
  }
  
  return data;
};

exports.getTrendingMovies = () => fetchFromTMDB("/trending/movie/week", "trending_movies");
exports.getNowPlayingMovies = () => fetchFromTMDB("/movie/now_playing", "now_playing_movies");
exports.getPopularMovies = () => fetchFromTMDB("/movie/popular", "popular_movies");
exports.getMovieById = (id) => fetchFromTMDB(`/movie/${id}`, `movie_${id}`);
exports.getMovieVideos = (id) => fetchFromTMDB(`/movie/${id}/videos`, `videos_${id}`);
exports.searchMovies = (query) => fetchFromTMDB(`/search/movie?query=${encodeURIComponent(query)}`, `search_${query}`);
exports.getDiscoverMovies = (queryParams) => fetchFromTMDB(`/discover/movie?${queryParams}`, `discover_${queryParams}`);
exports.getWatchProviders = (id) => fetchFromTMDB(`/movie/${id}/watch/providers`, `providers_${id}`);
