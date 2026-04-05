const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlistController');
const authMiddleware = require('../middlewares/auth');

router.post('/add', authMiddleware, wishlistController.addToWishlist);
router.get('/:userId', authMiddleware, wishlistController.getWishlist);
router.delete('/remove', authMiddleware, wishlistController.removeFromWishlist);

module.exports = router;
