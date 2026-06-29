import connectDB from "../src/config/db.js";
import Course from "../src/models/Course.js";
import Category from "../src/models/Category.js";

const check = async () => {
  await connectDB();
  try {
    const courses = await Course.find({}).limit(5);
    console.log("DB courses limit 5:", JSON.stringify(courses, null, 2));

    const categories = await Category.find({}).limit(5);
    console.log("DB categories limit 5:", JSON.stringify(categories, null, 2));
    
    process.exit(0);
  } catch (error) {
    console.error("Check failed:", error);
    process.exit(1);
  }
};

check();
