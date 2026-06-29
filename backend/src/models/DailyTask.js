import mongoose from "mongoose";

const dailyTaskSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: [true, "Tiêu đề nhiệm vụ là bắt buộc"],
      trim: true,
    },
    points: {
      type: Number,
      required: [true, "Điểm thưởng là bắt buộc"],
      default: 20,
    },
    activeDate: {
      type: String,
      default: "Hôm nay",
    },
  },
  {
    _id: false,
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

const DailyTask = mongoose.model("DailyTask", dailyTaskSchema);
export default DailyTask;
