import express from "express";
import {
  getProjects,
  getAllProject,
  createProject,
  updateProject,
  deleteProject,
  getProjectDetail,
  publishProject,
  getPublicProject,
  cloneProject,
} from "../app/controllers/ProjectController.js";

import { verifyToken, verifyMarketing } from "../middlewares/verify.js";

const router = express.Router();

// public
router.get("/public/:id", getPublicProject);
router.post("/publish/:id", verifyToken, publishProject);

// protected (Any authenticated user)
router.get("/all", verifyToken, getAllProject);
router.get("/:id", verifyToken, getProjectDetail);

// Clone project (Sales customization)
router.post("/clone/:id", verifyToken, cloneProject);

// Delete project (Any authenticated user can delete their own projects)
router.delete("/delete/:id", verifyToken, deleteProject);

// Update project (Any authenticated user can update their own projects)
router.put("/update/:id", verifyToken, updateProject);

// Marketing only (Get, Create)
router.get("/", verifyMarketing, getProjects);
router.post("/create", verifyMarketing, createProject);

export default router;
