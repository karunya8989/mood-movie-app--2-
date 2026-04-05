const express = require("express");
const router = express.Router();
const recController = require("../controllers/recommendationController");

router.get("/smart", recController.getRecommendations);
router.post("/dna", recController.getDnaRecommendations);

module.exports = router;
