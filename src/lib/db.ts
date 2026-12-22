import "server-only";
import mongoose from "mongoose";

// One shared connection, reused across hot reloads in development.
const globalForMongoose = globalThis as unknown as {
  mongooseConn?: Promise<typeof mongoose>;
};

export function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Copy .env.example to .env.local.");
  }
  if (!globalForMongoose.mongooseConn) {
    globalForMongoose.mongooseConn = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
  }
  return globalForMongoose.mongooseConn;
}
