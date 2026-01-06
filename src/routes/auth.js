import express from "express";

import {
  register,
  login,
  logout,
  refreshToken,
} from "../app/controllers/AuthController.js";
import { verifyToken } from "../middlewares/verify.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", verifyToken, logout);
router.post("/refreshToken", refreshToken);

export default router;
