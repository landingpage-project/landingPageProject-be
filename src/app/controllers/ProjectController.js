import mongoose from "mongoose";

import ProjectModel from "../models/ProjectModel.js";
import { slugifyString } from "../../helper/slugify.js";
import {
  extractImageUrls,
  getPublicIdFromUrl,
  deleteCloudinaryImages,
} from "../../utils/cloudinaryUtils.js";

export const getProjects = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const userId = req.user._id;

    // query song song
    const [projects, total] = await Promise.all([
      ProjectModel.find({ createdBy: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("createdBy", "name email"),
      ProjectModel.countDocuments({ createdBy: userId }),
    ]);

    return res.status(200).json({
      success: true,
      data: projects,
      pagination: {
        totalItems: total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        pageSize: limit,
      },
    });
  } catch (error) {
    console.error("Error getting projects:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to get projects",
    });
  }
};

export const getAllProject = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const userId = req.user._id;
    const userRole = req.user.role;

    // Xây dựng query dựa trên role
    let query = {};

    if (userRole === "sale") {
      // Sales: Xem tất cả projects (templates + own projects)
      // Frontend sẽ filter based on tabs
      query = {};
    } else if (userRole === "marketing") {
      // Marketing: Chỉ xem projects của mình
      query = { createdBy: userId };
    } else {
      // Các role khác: Xem tất cả
      query = {};
    }

    const [projects, total] = await Promise.all([
      ProjectModel.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("createdBy", "name email")
        .populate("parentProject", "name"), // Populate parent project info
      ProjectModel.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: projects,
      pagination: {
        totalItems: total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        pageSize: limit,
      },
    });
  } catch (error) {
    console.error("Error getting all projects:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to get all projects",
    });
  }
};

export const getProjectDetail = async (req, res) => {
  const { id } = req.params;
  // const userId = req.user._id;
  try {
    const project = await ProjectModel.findOne({
      _id: id,
      // createdBy: userId,
    }).populate("createdBy", "name");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Get project detail successfully",
      data: project,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      error: "Failed to get project detail",
    });
  }
};

export const createProject = async (req, res) => {
  const { name, tag } = req.body;
  const userId = req.user._id;
  try {
    const projects = await ProjectModel.find({ name, createdBy: userId });
    if (projects.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Project name already exists",
      });
    }

    const slug = slugifyString(name);

    // Kiểm tra xem subdomain có bị trùng không (Global check)
    // Nếu trùng thì để trống (cho user tự đặt khi Publish), nếu không thì set default = slug
    let subdomain = slug;
    const existSubdomain = await ProjectModel.findOne({ subdomain });
    if (existSubdomain) {
      subdomain = undefined;
    }

    const project = await ProjectModel.create({
      name,
      tag,
      slug,
      subdomain,
      createdBy: userId,
    });
    return res.status(200).json({
      success: true,
      message: "Create project successfully",
      data: project,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      error: "Failed to create project",
    });
  }
};

export const updateProject = async (req, res) => {
  const { id } = req.params;
  // lấy thông tin từ body
  const { name, tag, draftDesignData, publishedDesignData, status } = req.body;

  const userId = req.user._id;
  try {
    // tìm project
    const project = await ProjectModel.findOne({ _id: id, createdBy: userId });
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    // logic update name và slug
    if (name !== undefined) {
      project.name = name;
      project.slug = slugifyString(name);
    }
    if (tag !== undefined) project.tag = tag;
    if (status !== undefined) project.status = status;

    // IMAGE CLEANUP LOGIC
    if (draftDesignData !== undefined) {
      // lấy url cũ
      const oldUrls = extractImageUrls(project.draftDesignData);
      // lấy url mới
      const newUrls = extractImageUrls(draftDesignData);
      // so sánh
      const toDelete = oldUrls.filter((url) => !newUrls.includes(url));

      if (toDelete.length > 0) {
        const publicIds = toDelete.map(getPublicIdFromUrl).filter(Boolean);
        if (publicIds.length > 0) {
          // xóa ảnh và cleanup
          deleteCloudinaryImages(publicIds);
        }
      }
      project.draftDesignData = draftDesignData;
    }

    if (publishedDesignData !== undefined)
      project.publishedDesignData = publishedDesignData;

    await project.save();
    return res.status(200).json({
      success: true,
      message: "Update project successfully",
      data: project,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      error: "Failed to update project",
    });
  }
};

export const deleteProject = async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  try {
    const project = await ProjectModel.findOneAndDelete({
      _id: id,
      createdBy: userId,
    });
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }
    return res.status(200).json({
      success: true,
      message: "Delete project successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      error: "Failed to delete project",
    });
  }
};

// Public API for View Page (No Auth required)
export const getPublicProject = async (req, res) => {
  const { id } = req.params; // Tham số trên URL (có thể là ID hoặc Slug)

  try {
    let query = { status: "published" };

    // Nếu chuỗi 'id' truyền vào là một ObjectId hợp lệ => Tìm theo _id
    if (mongoose.Types.ObjectId.isValid(id)) {
      query._id = id;
    } else {
      // Ngược lại => Tìm theo subdomain
      query.subdomain = id;
    }

    // Thực hiện tìm kiếm với query động vừa tạo
    const project = await ProjectModel.findOne(query).populate(
      "createdBy",
      "name email"
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy dự án hoặc đường dẫn không tồn tại",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lấy dữ liệu dự án thành công",
      data: project,
    });
  } catch (error) {
    console.error("Error getPublicProject:", error);
    return res.status(500).json({
      success: false,
      error: "Lỗi hệ thống khi tải trang",
    });
  }
};

export const publishProject = async (req, res) => {
  const { id } = req.params;
  const { subdomain } = req.body;

  try {
    const project = await ProjectModel.findById(id);
    if (!project)
      return res.status(404).json({ message: "Dự án không tồn tại" });

    // 1. Kiểm tra có bản nháp để xuất bản không
    if (!project.draftDesignData) {
      return res
        .status(400)
        .json({ message: "Chưa có nội dung thiết kế để xuất bản!" });
    }

    const subdomainRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!subdomain || !subdomainRegex.test(subdomain)) {
      return res
        .status(400)
        .json({ message: "Tên miền phụ không hợp lệ (Vi phạm quy tắc DNS)" });
    }

    // 2. Kiểm tra trùng Subdomain (Nếu người dùng thay đổi subdomain)
    if (subdomain !== project.subdomain) {
      const exist = await ProjectModel.findOne({ subdomain, _id: { $ne: id } });
      if (exist) {
        return res.status(400).json({
          message: "Tên miền này đã có người sử dụng, vui lòng chọn tên khác.",
        });
      }
      project.subdomain = subdomain; // Cập nhật subdomain mới
    }

    // 3. COPY DỮ LIỆU: NHÁP -> THẬT (Core Logic)
    project.publishedDesignData = project.draftDesignData;

    // 4. Cập nhật Trạng thái & URL
    const systemDomain = process.env.MAIN_DOMAIN || "lvh.me:3000";
    const liveUrl = `${req.protocol}://${project.subdomain}.${systemDomain}`;

    project.status = "published";
    project.liveUrl = liveUrl;
    await project.save();

    // 5. Trả về kết quả
    return res.status(200).json({
      success: true,
      message: "Xuất bản thành công!",
      data: { liveUrl },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Lỗi hệ thống khi xuất bản" });
  }
};

// Clone project (Sales customization feature)
export const cloneProject = async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  const userId = req.user._id;

  try {
    // tìm project gốc
    const parentProject = await ProjectModel.findById(id);

    if (!parentProject) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy project gốc",
      });
    }
    // kiểm tra obj rỗng
    const isEmpty = (obj) =>
      !obj || (typeof obj === "object" && Object.keys(obj).length === 0);

    let sourceData = parentProject.publishedDesignData;

    // Nếu Published rỗng thì lấy Draft
    if (isEmpty(sourceData)) {
      sourceData = parentProject.draftDesignData;
    }

    // Nếu Draft cũng rỗng
    if (isEmpty(sourceData)) {
      return res
        .status(400)
        .json({ message: "Mẫu này chưa có nội dung thiết kế!" });
    } else {
      sourceData = JSON.parse(JSON.stringify(sourceData));
    }

    // kiểm tra name trùng
    const existingProject = await ProjectModel.findOne({
      name,
      createdBy: userId,
    });

    if (existingProject) {
      return res.status(400).json({
        success: false,
        message: "Tên project đã tồn tại, vui lòng chọn tên khác",
      });
    }

    // tạo slug
    const slug = slugifyString(name);

    // clone project với design data từ published hoặc draft
    const clonedProject = await ProjectModel.create({
      name,
      slug,
      subdomain: undefined, // Sales sẽ tự set khi publish
      tag: parentProject.tag,
      draftDesignData: sourceData,
      parentProject: parentProject._id,
      requiredVariable: parentProject.requiredVariable,
      createdBy: userId,
      status: "draft",
      isTemplate: false, // bản clone không phải template
    });

    // tăng clonedCount của parent
    await ProjectModel.findByIdAndUpdate(id, {
      $inc: { clonedCount: 1 },
    });

    return res.status(200).json({
      success: true,
      message: "Clone project thành công",
      data: clonedProject,
    });
  } catch (error) {
    console.error("Error cloning project:", error);
    return res.status(500).json({
      success: false,
      error: "Lỗi khi clone project",
    });
  }
};
