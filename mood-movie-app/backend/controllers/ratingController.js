const Rating = require('../models/Rating');
const Movie = require('../models/Movie');

// POST /api/rate
exports.addOrUpdateRating = async (req, res) => {
  try {
    const { movieId, rating } = req.body;
    const userId = req.user.id;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Upsert rating (if user already rated, update it, else create)
    let userRating = await Rating.findOne({ userId, movieId });
    if (userRating) {
      userRating.rating = rating;
      await userRating.save();
    } else {
      userRating = new Rating({ userId, movieId, rating });
      await userRating.save();
    }

    // Recalculate average movie rating
    const allRatings = await Rating.find({ movieId });
    const avgRating = allRatings.reduce((acc, curr) => acc + curr.rating, 0) / allRatings.length;

    await Movie.findByIdAndUpdate(movieId, { rating: avgRating });

    res.json({ message: 'Rating submitted successfully', averageRating: avgRating });
  } catch (err) {
    console.error('Submit Rating Error:', err);
    res.status(500).json({ message: 'Server error submitting rating' });
  }
};

// GET /api/ratings/:movieId
exports.getMovieRatings = async (req, res) => {
  try {
    const ratings = await Rating.find({ movieId: req.params.movieId }).populate('userId', 'username');
    res.json(ratings);
  } catch (err) {
    console.error('Fetch Ratings Error:', err);
    res.status(500).json({ message: 'Server error fetching ratings' });
  }
};
