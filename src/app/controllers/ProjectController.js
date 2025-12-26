import ProjectModel from "../models/ProjectModel.js";
import { slugifyString } from "../../helper/slugify.js";

export const getProjects = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // query song song
    const [projects, total] = await Promise.all([
      ProjectModel.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("createdBy", "name email"),
      ProjectModel.countDocuments(),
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

export const createProject = async (req, res) => {
  const { name, tag } = req.body;
  try {
    const projects = await ProjectModel.find({ name });
    if (projects.length > 0) {
      return res.status(400).json({ error: "Project name already exists" });
    }

    const slug = slugifyString(name);
    const project = await ProjectModel.create({
      name,
      tag,
      slug,
    });
    return res.status(200).json({
      success: true,
      message: "Create project successfully",
      data: project,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to create project" });
  }
};

export const updateProject = async (req, res) => {
  const { id } = req.params;
  const { name, tag } = req.body;
  try {
    const project = await ProjectModel.findById(id);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }
    project.name = name;
    project.tag = tag;
    await project.save();
    return res.status(200).json({
      success: true,
      message: "Update project successfully",
      data: project,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to update project" });
  }
};

export const deleteProject = async (req, res) => {
  const { id } = req.params;
  try {
    const project = await ProjectModel.findByIdAndDelete(id);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }
    return res.status(200).json({
      success: true,
      message: "Delete project successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to delete project" });
  }
};
