import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["marketing", "admin", "sale"],
      default: "marketing",
    },
    position: {
      type: String,
      default: "",
    },
    profile: {
      fullName: String, // Thay cho {{sale_name}}
      phoneNumber: String, // Thay cho {{sale_phone}}
      zaloLink: String, // Thay cho {{sale_zalo}}
      avatarUrl: String, // Thay cho {{sale_avatar}}
      websiteUrl: String, // Thay cho {{sale_website}}
    },
  },
  { timestamps: true }
);
const UserModel = mongoose.model("users", UserSchema);

export default UserModel;
