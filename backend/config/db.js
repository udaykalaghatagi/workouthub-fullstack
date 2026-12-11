import mongoose from "mongoose";

/**
 * Connects the Express server to MongoDB Atlas using Mongoose.
 * Returns true when connected, or false if MONGO_URI is not configured yet.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes("<username>") || mongoUri.includes("<cluster-url>")) {
    const message =
      "MONGO_URI is not configured in backend/.env. Add your MongoDB Atlas connection string.";
    if (process.env.NODE_ENV === "production") {
      console.error(`Database Error: ${message}`);
      process.exit(1);
    }
    console.warn(`Warning: ${message}`);
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
