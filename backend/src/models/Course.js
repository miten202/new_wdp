import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: [true, "Tiêu đề khóa học là bắt buộc"],
      trim: true,
    },
    category_ids: [
      {
        type: String,
      }
    ],
    level: {
      type: String,
      required: [true, "Cấp độ khóa học là bắt buộc"],
    },
    price: {
      type: Number,
      default: 0,
    },
    short_description: {
      type: String,
      required: false,
    },
    full_description: {
      type: String,
      required: false,
    },
    thumbnail_url: {
      type: String,
      required: false,
    },
    mentor_id: {
      type: String,
      required: false,
    },
    status: {
      type: String,
      default: "published",
    },
  },
  {
    _id: false,
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

const Course = mongoose.model("Course", courseSchema);
export default Course;
