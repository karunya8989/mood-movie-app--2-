const Wishlist = require('../models/Wishlist');
const Movie = require('../models/Movie');

// POST /api/wishlist/add
exports.addToWishlist = async (req, res) => {
  try {
    const { movieId } = req.body;
    const userId = req.user.id; // Expecting authMiddleware to populate req.user

    const existingEntry = await Wishlist.findOne({ userId, movieId });
    if (existingEntry) {
      return res.status(400).json({ message: 'Movie already in wishlist' });
    }

    const newWishlistItem = new Wishlist({ userId, movieId });
    await newWishlistItem.save();

    res.status(201).json({ message: 'Movie added to wishlist', wishlistItem: newWishlistItem });
  } catch (err) {
    console.error('Add to Wishlist Error:', err);
    res.status(500).json({ message: 'Server error adding to wishlist' });
  }
};

// GET /api/wishlist/:userId
exports.getWishlist = async (req, res) => {
  try {
    const userId = req.params.userId;
    // We populate the movie details so the frontend gets full movie objects
    const wishlistItems = await Wishlist.find({ userId }).populate('movieId');
    res.json(wishlistItems);
  } catch (err) {
    console.error('Fetch Wishlist Error:', err);
    res.status(500).json({ message: 'Server error fetching wishlist' });
  }
};

// DELETE /api/wishlist/remove
exports.removeFromWishlist = async (req, res) => {
  try {
    const { movieId } = req.body;
    const userId = req.user.id;

    const deletedItem = await Wishlist.findOneAndDelete({ userId, movieId });
    if (!deletedItem) {
      return res.status(404).json({ message: 'Movie not found in wishlist' });
    }

    res.json({ message: 'Movie removed from wishlist' });
  } catch (err) {
    console.error('Remove from Wishlist Error:', err);
    res.status(500).json({ message: 'Server error removing from wishlist' });
  }
};
