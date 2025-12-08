import express from "express";
import {
  createTask,
  updateTask,
  updateTaskStatus,
  getTasksByGroup
} from "../controllers/taskController.js";
import { requirePermission } from "../middlewares/permissions.js";

const router = express.Router();

// Lấy tất cả task theo group
router.get("/group/:groupId", getTasksByGroup);

// Tạo task trong group/shift
router.post("/", requirePermission("task_create"), createTask);

// Cập nhật task
router.patch("/:taskId", requirePermission("task_update"), updateTask);

// Cập nhật trạng thái task
router.patch("/:taskId/status", updateTaskStatus);

export default router;
