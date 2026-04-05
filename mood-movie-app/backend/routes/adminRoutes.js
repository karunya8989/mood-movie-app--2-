const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const authMiddleware = require("../middlewares/authMiddleware");
const User = require("../models/User");

// Admin Middleware Check
const adminMiddleware = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Admin access denied" });
    }
    next();
  } catch (err) {
    res.status(500).json({ message: "Role check failed" });
  }
};

router.use(authMiddleware);
router.use(adminMiddleware);

router.get("/stats", adminController.getDashboardStats);

module.exports = router;
