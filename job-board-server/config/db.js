/**
 * db.js — MongoDB connection via Mongoose (cached for serverless + local)
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!global._mongoosePromise) {
    global._mongoosePromise = mongoose
      .connect(process.env.MONGODB_URI, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
      })
      .then((conn) => {
        console.log(`✅ MongoDB connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((error) => {
        global._mongoosePromise = null;
        console.error(`❌ MongoDB connection error: ${error.message}`);
        if (!process.env.VERCEL) {
          process.exit(1);
        }
        throw error;
      });
  }

  return global._mongoosePromise;
};

module.exports = connectDB;
