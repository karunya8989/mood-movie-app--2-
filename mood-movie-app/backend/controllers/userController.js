const User = require("../models/User");

exports.getUserData = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("wishlist ratings role");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({
      wishlist: user.wishlist || [],
      ratings: user.ratings && typeof user.ratings === "object" ? user.ratings : {},
      role: user.role || "user"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load user data" });
  }
};

exports.syncUserData = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (Array.isArray(req.body.wishlist)) {
      user.wishlist = req.body.wishlist;
    }
    if (req.body.ratings && typeof req.body.ratings === "object") {
      user.ratings = { ...(user.ratings || {}), ...req.body.ratings };
    }

    await user.save();
    res.json({ message: "Synced" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Sync failed" });
  }
};
