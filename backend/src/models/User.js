import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },
    full_name: {
      type: String,
      required: [true, "Họ và tên là bắt buộc"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email là bắt buộc"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: false,
    },
    password_hash: {
      type: String,
      required: false,
    },
    roles: [
      {
        type: String,
      }
    ],
    role: {
      type: String,
      required: false,
    },
    phone: {
      type: String,
      required: false,
      trim: true,
    },
    status: {
      type: String,
      default: "active",
    },
    avatar_url: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "",
    },
    skills: [
      {
        type: String,
      }
    ],
    provider: {
      type: String,
      default: "local",
    },
    provider_id: {
      type: String,
      default: null,
    },
    total_points: {
      type: Number,
      default: 0,
    },
    current_streak: {
      type: Number,
      default: 0,
    },
    max_streak: {
      type: Number,
      default: 0,
    },
    mentor_application: {
      type: Object,
      default: null,
    },
    bank_account: {
      type: Object,
      default: null,
    },
  },
  {
    _id: false, // Tell Mongoose not to automatically generate ObjectId for _id
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

const User = mongoose.model("User", userSchema);
export default User;
