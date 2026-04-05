const recommendationService = require("../services/recommendationService");

exports.getRecommendations = async (req, res) => {
  try {
    const textQuery = req.query.text;
    if (!textQuery) {
      return res.status(400).json({ error: "Please provide 'text' query parameter." });
    }

    const recommendations = await recommendationService.getSmartRecommendations(textQuery);
    res.json(recommendations);
  } catch (err) {
    console.error("AI Recommendation Error:", err);
    res.status(500).json({ error: "Failed to process smart recommendations" });
  }
};

exports.getDnaRecommendations = async (req, res) => {
  try {
    const dnaPayload = req.body;
    if (!dnaPayload) {
      return res.status(400).json({ error: "Please provide DNA payload in body." });
    }

    const recommendations = await recommendationService.getDnaRecommendations(dnaPayload);
    res.json(recommendations);
  } catch (err) {
    console.error("DNA Recommendation Error:", err);
    res.status(500).json({ error: "Failed to process DNA recommendations" });
  }
};
