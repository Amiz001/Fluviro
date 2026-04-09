import mongoose from "mongoose";

const cached = globalThis.mongooseConnection || { conn: null, promise: null };
globalThis.mongooseConnection = cached;

const connectDB = async () => {
  try {
    if (cached.conn) return cached.conn;

    if (!cached.promise) {
      cached.promise = mongoose.connect(process.env.MONGO_URI);
    }

    cached.conn = await cached.promise;
    console.log(`MongoDB Connected: ${cached.conn.connection.host}`);
    return cached.conn;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    cached.promise = null;
    throw error;
  }
};

export default connectDB;
