const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  movieId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Movie',
    required: true
  }
}, { timestamps: true });

// Prevent duplicate entries of the same movie for a user
wishlistSchema.index({ userId: 1, movieId: 1 }, { unique: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
