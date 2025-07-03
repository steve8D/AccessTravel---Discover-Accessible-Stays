import mongoose from "mongoose";

const MONGODB_URL =
  process.env.MONGODB_URL || "mongodb://0.0.0.0:27017/mongodb";

// This function returns a promise that resolves only when the connection is open
export const connectToDatabase = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!process.env.MONGODB_URL) {
      console.error("✖ MONGODB_URL is not set in environment variables.");
      console.error("Using default connection string:", MONGODB_URL);
    }

    if (
      mongoose.connection.readyState === 1 ||
      mongoose.connection.readyState === 2
    ) {
      console.log("Already connected or connecting to MongoDB.");
      return resolve();
    }

    mongoose.connection.on("connected", () => {
      console.log("✔ Mongoose is successfully connected.");
      resolve();
    });

    mongoose.connection.on("error", (err) => {
      console.error("✖ Mongoose connection error:", err);
      reject(err);
    });

    mongoose.connection.on("disconnected", () => {
      console.log("Mongoose disconnected.");
    });

    console.log("Attempting to connect to MongoDB...");
    mongoose.connect(MONGODB_URL).catch((err) => {
      console.error("Mongoose.connect() failed", err);
      reject(err);
    });
  });
};

export const closeDatabaseConnection = async () => {
  // Ensure we are connected before trying to close
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
  }
};

export const dropDatabase = async () => {
  if (mongoose.connection.readyState !== 1) {
    console.warn("Cannot drop database: not connected to MongoDB.");
    return;
  }
  console.log("Dropping database...");
  await mongoose.connection.db!.dropDatabase();
  console.log("Database dropped successfully.");
};
