import mongoose from "mongoose";

const ProjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
    },
    tag: {
      type: String,
    },
    designData: { type: mongoose.Schema.Types.Mixed, default: {} },
    requiredVariable: [{ type: String }],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived"], // Nháp, Đã xuất bản, Lưu trữ
      default: "draft",
    }
  },
  { timestamps: true }
);

const ProjectModel = mongoose.model("projects", ProjectSchema);
export default ProjectModel;