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
} from "../app/controllers/ProjectController.js";

import { verifyToken, verifyMarketing } from "../middlewares/verify.js";

const router = express.Router();

// public
router.get("/public/:id", getPublicProject);
router.post("/publish/:id", verifyToken, publishProject);

// protected (Any authenticated user)
router.get("/all", verifyToken, getAllProject);
router.get("/:id", verifyToken, getProjectDetail);

// Marketing only (Get, Create, Update, Delete)
router.get("/", verifyMarketing, getProjects);
router.post("/create", verifyMarketing, createProject);
router.put("/update/:id", verifyMarketing, updateProject);
router.delete("/delete/:id", verifyMarketing, deleteProject);

export default router;
