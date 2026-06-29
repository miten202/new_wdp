import fs from "fs";
import path from "path";
import connectDB from "./src/config/db.js";
import mongoose from "mongoose";

const importData = async () => {
  // Connect to database
  await connectDB();

  try {
    const dbPath = path.join(process.cwd(), "database.json");
    
    if (!fs.existsSync(dbPath)) {
      console.log("===================================================");
      console.error("🔴 KHÔNG TÌM THẤY TỆP database.json trong thư mục backend!");
      console.log("👉 Hướng dẫn:");
      console.log("1. Bạn hãy sao chép tệp database.json gốc chứa hơn 1000 dòng của bạn.");
      console.log("2. Dán tệp đó vào thư mục gốc của backend (cùng cấp với server.js).");
      console.log("3. Chạy lại lệnh: node import_db.js");
      console.log("===================================================");
      process.exit(1);
    }

    console.log("📖 Đang đọc tệp dữ liệu database.json...");
    const rawData = fs.readFileSync(dbPath, "utf8");
    const dbData = JSON.parse(rawData);

    const db = mongoose.connection.db;

    // Loop through collections in JSON file
    for (const [collectionName, documents] of Object.entries(dbData)) {
      if (!Array.isArray(documents) || documents.length === 0) {
        console.log(`⚠️ Bỏ qua collection trống: ${collectionName}`);
        continue;
      }

      console.log(`🧹 Đang dọn sạch dữ liệu cũ trong collection: ${collectionName}...`);
      await db.collection(collectionName).deleteMany({});

      console.log(`💾 Đang nạp ${documents.length} bản ghi vào collection: ${collectionName}...`);
      await db.collection(collectionName).insertMany(documents);
    }

    console.log("===================================================");
    console.log("🟢 ĐÃ NHẬP TOÀN BỘ 1000+ DÒNG DỮ LIỆU LÊN MONGODB ATLAS THÀNH CÔNG!");
    console.log("===================================================");
    process.exit(0);
  } catch (error) {
    console.error("🔴 Lỗi trong quá trình nhập dữ liệu:", error.message);
    process.exit(1);
  }
};

importData();
