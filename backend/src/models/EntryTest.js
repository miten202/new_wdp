import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: false,
  },
  content: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["single", "multiple", "boolean"],
    default: "single",
  },
  options: [
    {
      type: String,
      required: true,
    },
  ],
  correctAnswers: [
    {
      type: Number,
      required: true,
    },
  ],
  explanation: {
    type: String,
    required: true,
  },
});

const entryTestSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    categoryId: {
      type: String,
      required: true,
      unique: true,
    },
    duration: {
      type: Number,
      required: true,
    },
    questions: [questionSchema],
  },
  {
    _id: false,
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

const EntryTest = mongoose.model("EntryTest", entryTestSchema);
export default EntryTest;
