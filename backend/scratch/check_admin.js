import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../src/models/User.js";
import connectDB from "../src/config/db.js";

dotenv.config();

const check = async () => {
  await connectDB();
  const admin = await User.findOne({ email: "admin@englishschool.com" });
  console.log("Admin User from MongoDB:", admin);
  mongoose.connection.close();
};

check();
