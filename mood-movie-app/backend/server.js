require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./db");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/test", (req, res) => {
  res.json({ message: "Backend working perfectly 🚀" });
});

app.use("/api", authRoutes);
app.use("/api/user", userRoutes);

const adminRoutes = require("./routes/adminRoutes");
app.use("/api/admin", adminRoutes);

const tmdbRoutes = require("./routes/tmdbRoutes");
app.use("/api/tmdb", tmdbRoutes);

const recRoutes = require("./routes/recommendationRoutes");
app.use("/api/recommend", recRoutes);

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed" || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ message: "Invalid JSON body" });
  }
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(async () => {
    try {
      const User = require("./models/User");
      await User.collection.dropIndex("email_1");
      console.log("✅ Dropped deprecated email_1 index");
    } catch (e) {
      // Ignore if index doesn't exist
    }

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start:", err);
    process.exit(1);
  });
