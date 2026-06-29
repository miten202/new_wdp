import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import entryTestRoutes from "./src/routes/entryTestRoutes.js";
import aiRoutes from "./src/routes/aiRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import courseRoutes from "./src/routes/courseRoutes.js";
import { mockCategories } from "./src/data/mockData.js";
import connectDB from "./src/config/db.js";
import Course from "./src/models/Course.js";

dotenv.config();

// Connect to MongoDB Database
connectDB();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({
  origin: "*", // Allow all origins for simplicity in local development
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Category helper route (useful for dropdown select in UI)
app.get("/api/v1/categories", (req, res) => {
  res.json({
    success: true,
    data: mockCategories
  });
});

// Courses API routes from MongoDB
app.get("/api/v1/courses", async (req, res) => {
  try {
    const courses = await Course.find({});
    res.json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi truy vấn khóa học." });
  }
});

app.get("/api/v1/courses/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khóa học." });
    }
    
    // Add curriculum sections dynamically for the player experience
    const mockSections = [
      {
        title: "Unit 1: Introduction & Basic Greetings",
        lessons: [
          {
            title: "Bài 1: Làm quen & Tự giới thiệu",
            steps: [
              { id: "step-1-1", type: "video", title: "Video: Luyện nghe hội thoại cơ bản", url: "https://www.w3schools.com/html/mov_bbb.mp4" },
              { id: "step-1-2", type: "text", title: "Văn bản: Ghi nhớ từ vựng trọng tâm", content: "<h3>Từ vựng giao tiếp cốt lõi:</h3><ul><li><strong>Nice to meet you</strong>: Rất vui được gặp bạn</li><li><strong>How are you doing?</strong>: Bạn khỏe không?</li></ul>" }
            ]
          }
        ]
      },
      {
        title: "Unit 2: Comprehensive Grammar & Quiz",
        lessons: [
          {
            title: "Bài 2: Thực hành làm bài kiểm tra trắc nghiệm",
            steps: [
              { id: "step-2-1", type: "quiz", title: "Quiz: Kiểm tra từ vựng đã học", questions: [
                { question: "Từ nào đồng nghĩa với 'Hello'?", options: ["Hi", "Goodbye", "Thank you", "Please"], correctIdx: 0, explanation: "'Hi' và 'Hello' đều dùng để chào hỏi xã giao." },
                { question: "Chọn câu trả lời phù hợp cho 'How are you?':", options: ["I am fine, thank you.", "Nice to meet you.", "Goodbye.", "Yes, please."], correctIdx: 0, explanation: "'I am fine, thank you' là câu trả lời kinh điển khi được hỏi thăm sức khỏe." }
              ]}
            ]
          }
        ]
      }
    ];

    const courseObj = course.toObject();
    courseObj.sections = mockSections;

    res.json({ success: true, data: courseObj });
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi truy vấn chi tiết khóa học." });
  }
});

// Main routes
app.use("/api/v1/entry-tests", entryTestRoutes);
app.use("/api/v1/ai", aiRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/courses", courseRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err);
  res.status(500).json({
    success: false,
    message: "Đã xảy ra lỗi hệ thống nội bộ."
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`  🚀 Server is running on http://localhost:${PORT}`);
  console.log(`  📝 Entry Test APIs: http://localhost:${PORT}/api/v1/entry-tests`);
  console.log(`===================================================`);
});
