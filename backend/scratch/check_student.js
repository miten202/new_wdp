import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../src/models/User.js";
import connectDB from "../src/config/db.js";

dotenv.config();

const check = async () => {
  await connectDB();
  const student = await User.findOne({ email: "teen.student@example.com" });
  console.log("Student User from MongoDB:", student);
  mongoose.connection.close();
};

check();
