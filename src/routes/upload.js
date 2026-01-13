import express from "express";

import uploadCloud from "../middlewares/uploader.js";
import { uploadFile } from "../app/controllers/UploadController.js";
import { verifyToken } from "../middlewares/verify.js";

const router = express.Router();

router.post("/upload", verifyToken, uploadCloud.single("file"), uploadFile);

export default router;
