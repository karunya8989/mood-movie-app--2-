const tmdbService = require("./tmdbService");
const moodAnalyzer = require("./moodAnalyzer");

/**
 * Score = (mood match * 0.5) + (rating * 0.3) + (popularity * 0.2)
 * All scaled to 100
 */
const MAX_POPULARITY = 1500; // heuristic normalization

const calculateMatchScore = (movie, targetGenreIds) => {
  // 1. Mood Match (max 100)
  const isGenreMatch = movie.genre_ids && movie.genre_ids.some(id => targetGenreIds.includes(parseInt(id)));
  const moodScore = isGenreMatch ? 100 : 30; // 100 if matches exactly, 30 fallback

  // 2. Rating (vote_average out of 10 -> scale to 100)
  const ratingScore = (movie.vote_average || 0) * 10;

  // 3. Popularity (normalize up to 1500)
  let popularityScore = ((movie.popularity || 0) / MAX_POPULARITY) * 100;
  if (popularityScore > 100) popularityScore = 100;

  // Final Algorithm
  const finalScore = (moodScore * 0.5) + (ratingScore * 0.3) + (popularityScore * 0.2);

  // Generate Explainability Message
  let matchReason = `🏆 ${finalScore.toFixed(0)}% Match | `;
  if (isGenreMatch) matchReason += `Perfect Genre Fit + `;
  if (ratingScore >= 80) matchReason += `High Rating + `;
  if (popularityScore >= 50) matchReason += `Trending`;
  if (!matchReason.includes('+')) matchReason += `Recommended for you`;

  // Clear up trailing plus
  matchReason = matchReason.replace(/\+ $/, "").trim();

  return {
    score: parseFloat(finalScore.toFixed(2)),
    reason: matchReason
  };
};

exports.getSmartRecommendations = async (userInputText) => {
  // 1. Analyze text to determine structured mood payload
  const analysis = moodAnalyzer.analyzeTextToMood(userInputText);
  const targetGenreIds = analysis.genreIds || [35]; // fallback just in case

  // 2. Fetch movies from TMDB for that genre (with sorting)
  const queryParams = new URLSearchParams({
    with_genres: targetGenreIds.join(','),
    sort_by: "popularity.desc",
    "vote_average.gte": 5, // Filter terribly rated
    page: 1
  });

  const tmdbData = await tmdbService.getDiscoverMovies(queryParams.toString());
  
  // 3. Score and format each movie
  const scoredMovies = tmdbData.results.map(movie => {
    const aiReview = calculateMatchScore(movie, targetGenreIds);
    return {
      ...movie,
      matchScore: aiReview.score,
      matchReason: aiReview.reason
    };
  });

  // 4. Sort strictly by our custom Smart Score descending
  scoredMovies.sort((a, b) => b.matchScore - a.matchScore);

  let suggestion = undefined;
  if (analysis.mood === "neutral" && analysis.confidence < 0.5) {
    suggestion = "Not sure what you're feeling — here are some popular picks based on neutral mood";
  }

  return {
    mood: analysis.mood,
    confidence: analysis.confidence,
    matched_keywords: analysis.matched_keywords,
    recommended_genres: analysis.recommended_genres,
    fallback_message: suggestion,
    movies: scoredMovies
  };
};
