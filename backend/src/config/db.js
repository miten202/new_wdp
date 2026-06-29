import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
  try {
    const connURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/elearning";
    
    console.log("🔄 Đang kết nối tới MongoDB...");
    const conn = await mongoose.connect(connURI);

    console.log(`===================================================`);
    console.log(`  🟢 MongoDB connected: ${conn.connection.host}`);
    console.log(`===================================================`);
  } catch (error) {
    console.error(`🔴 Lỗi kết nối MongoDB: ${error.message}`);
    process.exit(1); // Exit process with failure
  }
};

export default connectDB;
