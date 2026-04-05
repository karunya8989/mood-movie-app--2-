const express = require("express");
const router = express.Router();
const tmdbController = require("../controllers/tmdbController");

// Some TMDB routes can be public since they just fetch data
router.get("/trending", tmdbController.getTrending);
router.get("/now-playing", tmdbController.getNowPlaying);
router.get("/popular", tmdbController.getPopular);
router.get("/movie/:id", tmdbController.getMovieById);
router.get("/movie/:id/videos", tmdbController.getMovieVideos);
router.get("/movie/:id/providers", tmdbController.getWatchProviders);
router.get("/search", tmdbController.searchMovies);

module.exports = router;
