const Movie = require('../models/Movie');

// GET /api/movies
exports.getAllMovies = async (req, res) => {
  try {
    const movies = await Movie.find();
    res.json(movies);
  } catch (err) {
    console.error('Fetch Movies Error:', err);
    res.status(500).json({ message: 'Server error fetching movies' });
  }
};

// GET /api/movies/:id
exports.getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found' });
    res.json(movie);
  } catch (err) {
    console.error('Fetch Movie Error:', err);
    res.status(500).json({ message: 'Server error fetching movie' });
  }
};

// GET /api/movies/mood/:mood
exports.getMoviesByMood = async (req, res) => {
  try {
    const moodParams = req.params.mood.toLowerCase();
    const movies = await Movie.find({ mood: { $regex: new RegExp(`^${moodParams}$`, 'i') } });
    res.json(movies);
  } catch (err) {
    console.error('Fetch Movies By Mood Error:', err);
    res.status(500).json({ message: 'Server error fetching movies by mood' });
  }
};
