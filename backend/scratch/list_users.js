import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../src/models/User.js";
import connectDB from "../src/config/db.js";

dotenv.config();

const run = async () => {
  await connectDB();
  const users = await User.find({});
  console.log("=== ALL USERS IN DB ===");
  users.forEach(u => {
    let role = "unknown";
    if (u.roles.some(r => r.includes("admin"))) role = "admin";
    else if (u.roles.some(r => r.includes("mentor"))) role = "mentor";
    else if (u.roles.some(r => r.includes("student"))) role = "student";
    console.log(`Email: ${u.email} | Name: ${u.full_name} | Role: ${role} | ID: ${u._id}`);
  });
  mongoose.connection.close();
};

run();
