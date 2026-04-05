const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const authMiddleware = require('../middlewares/auth');

router.post('/rate', authMiddleware, ratingController.addOrUpdateRating);
router.get('/ratings/:movieId', ratingController.getMovieRatings);

module.exports = router;
