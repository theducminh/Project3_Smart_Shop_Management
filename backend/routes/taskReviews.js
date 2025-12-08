import express from "express";
import {
  createReview,
  getReviewsByTask
} from "../controllers/taskReviewController.js";
import { requirePermission } from "../middlewares/permissions.js";
const router = express.Router();
// Lấy tất cả đánh giá theo task
router.get("/task/:taskId", getReviewsByTask);
// Tạo đánh giá cho task
router.post("/", requirePermission("task_review_create"), createReview);
export default router;