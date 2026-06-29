import connectDB from "../src/config/db.js";
import authService from "../src/services/authService.js";

const test = async () => {
  await connectDB();
  
  try {
    const adminRes = await authService.login("admin@englishschool.com", "password123");
    console.log("Admin Logged In:", adminRes);

    const teacherRes = await authService.login("teacher@englishschool.com", "password123");
    console.log("Teacher Logged In:", teacherRes);

    const studentRes = await authService.login("teen.student@example.com", "password123");
    console.log("Student Logged In:", studentRes);
    
    process.exit(0);
  } catch (error) {
    console.error("TEST FAILED:", error);
    process.exit(1);
  }
};

test();
