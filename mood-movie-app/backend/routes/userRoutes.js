const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authMiddleware = require("../middlewares/authMiddleware");

// All user routes require authentication
router.use(authMiddleware);

router.get("/data", userController.getUserData);
router.post("/sync", userController.syncUserData);

module.exports = router;
