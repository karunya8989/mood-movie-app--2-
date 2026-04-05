const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (uri) {
    try {
      await mongoose.connect(uri);
      console.log("✅ MongoDB Connected");
      return;
    } catch (error) {
      console.error("❌ MONGO_URI connection failed:", error.message);
    }
  }

  console.warn("⚠️ Starting in-memory MongoDB (data is lost when the server stops). Set MONGO_URI for persistence.");
  const memoryServer = await MongoMemoryServer.create();
  await mongoose.connect(memoryServer.getUri());
  console.log("✅ In-memory MongoDB ready");
}

module.exports = connectDB;
