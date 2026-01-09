import express from "express";

import {
  getUserDetail,
  updateInfo,
  getPublicProfile,
} from "../app/controllers/UserController.js";
import { verifyToken } from "../middlewares/verify.js";
import uploadCloud from "../middlewares/uploader.js";

const router = express.Router();

router.get("/public/:username", getPublicProfile);
router.get("/detail", verifyToken, getUserDetail);
router.put(
  "/update-sale-info",
  verifyToken,
  uploadCloud.single("avatar"),
  updateInfo
);

export default router;
