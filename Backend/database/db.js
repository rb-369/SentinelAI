const mongoose = require("mongoose");

const MAX_RETRY_DELAY_MS = 60_000;
let retryTimer = null;

const connectDB = async (delayMs = 5_000) => {
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }

  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("MongoDB connection failed: MONGO_URI is not set");
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5_000 });
    console.log("MongoDB connected");
    return true;
  } catch (err) {
    console.error(
      `MongoDB connection failed: ${err.message}; retrying in ${delayMs / 1000}s`,
    );
    const nextDelay = Math.min(delayMs * 2, MAX_RETRY_DELAY_MS);
    retryTimer = setTimeout(() => {
      connectDB(nextDelay);
    }, delayMs);
    if (typeof retryTimer.unref === "function") {
      retryTimer.unref();
    }
    return false;
  }
};

const isDBConnected = () => mongoose.connection.readyState === 1;

module.exports = connectDB;
module.exports.isDBConnected = isDBConnected;
