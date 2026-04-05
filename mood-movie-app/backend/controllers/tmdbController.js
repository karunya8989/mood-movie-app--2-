const tmdbService = require("../services/tmdbService");

exports.getTrending = async (req, res) => {
  try {
    const data = await tmdbService.getTrendingMovies();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getNowPlaying = async (req, res) => {
  try {
    const data = await tmdbService.getNowPlayingMovies();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPopular = async (req, res) => {
  try {
    const data = await tmdbService.getPopularMovies();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMovieById = async (req, res) => {
  try {
    const data = await tmdbService.getMovieById(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMovieVideos = async (req, res) => {
  try {
    const data = await tmdbService.getMovieVideos(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getWatchProviders = async (req, res) => {
  try {
    const data = await tmdbService.getWatchProviders(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.searchMovies = async (req, res) => {
  try {
    const query = req.query.query;
    if (!query) return res.status(400).json({ error: "Missing query" });
    const data = await tmdbService.searchMovies(query);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
