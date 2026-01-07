import express from "express";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getProjectDetail,
} from "../app/controllers/ProjectController.js";

import { verifyToken } from "../middlewares/verify.js";

const router = express.Router();

router.get("/", verifyToken, getProjects);
router.get("/:id", verifyToken, getProjectDetail);
router.post("/create", verifyToken, createProject);
router.put("/update/:id", verifyToken, updateProject);
router.delete("/delete/:id", verifyToken, deleteProject);

export default router;
