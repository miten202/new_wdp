import connectDB from "./src/config/db.js";
import User from "./src/models/User.js";
import Category from "./src/models/Category.js";
import Course from "./src/models/Course.js";
import EntryTest from "./src/models/EntryTest.js";
import { mockUsers, mockCategories, mockCourses, mockEntryTests } from "./src/data/mockData.js";

const seedData = async () => {
  // Establish connection
  await connectDB();
  
  try {
    console.log("🧹 Đang dọn sạch các collections cũ...");
    await User.deleteMany({});
    await Category.deleteMany({});
    await Course.deleteMany({});
    await EntryTest.deleteMany({});
    
    console.log("💾 Đang nạp danh sách Users mẫu...");
    await User.insertMany(mockUsers);
    
    console.log("💾 Đang nạp danh sách Categories mẫu...");
    await Category.insertMany(mockCategories);
    
    console.log("💾 Đang nạp danh sách Courses mẫu...");
    await Course.insertMany(mockCourses);
    
    console.log("💾 Đang nạp danh sách đề thi Entry Tests...");
    const testsArray = Object.values(mockEntryTests);
    await EntryTest.insertMany(testsArray);
    
    console.log("===================================================");
    console.log("🟢 NẠP DỮ LIỆU LÊN MONGODB ATLAS THÀNH CÔNG!");
    console.log("===================================================");
    process.exit(0);
  } catch (error) {
    console.error("🔴 Lỗi nạp dữ liệu mẫu:", error.message);
    process.exit(1);
  }
};

seedData();