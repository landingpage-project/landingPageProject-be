import mongoose from "mongoose";

const ProjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    // slug định danh dự án
    slug: {
      type: String,
      required: true,
    },
    // subdomain định danh để xuất bản
    subdomain: {
      type: String,
      unique: true,
      sparse: true,
    },
    // tag
    tag: {
      type: String,
    },
    // design data
    draftDesignData: { type: mongoose.Schema.Types.Mixed, default: {} },
    // design data đã xuất bản
    publishedDesignData: { type: mongoose.Schema.Types.Mixed, default: {} },
    // live URL
    liveUrl: { type: String },
    // biến cần thay thế
    requiredVariable: [{ type: String }],
    // người tạo
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },
    // người cập nhật
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },
    // trạng thái
    status: {
      type: String,
      enum: ["draft", "published", "archived"], // Nháp, Đã xuất bản, Lưu trữ
      default: "draft",
    },
  },
  { timestamps: true }
);

const ProjectModel = mongoose.model("projects", ProjectSchema);
export default ProjectModel;
