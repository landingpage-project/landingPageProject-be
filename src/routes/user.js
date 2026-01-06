import express from "express";

import {
  getUserDetail,
  updateSaleInfo,
} from "../app/controllers/UserController.js";
import { verifyToken } from "../middlewares/verify.js";

const router = express.Router();

router.get("/detail", verifyToken, getUserDetail);
router.put("/update-sale-info", verifyToken, updateSaleInfo);

export default router;
