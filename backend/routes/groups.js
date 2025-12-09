import express from "express";
import { supabaseAuth } from "../middlewares/supabaseAuth.js";
import { requirePermission } from "../middlewares/permissions.js";

// Group controllers
import {
  createGroup,
  updateGroup,
  deleteGroup,
  getMyGroups,
  getGroupById,
  getMembers,
  addMember,
  removeMember
} from "../controllers/groupController.js";

// Shift controllers
import {
  getShifts,
  createShift,
  updateShift,
  deleteShift,
  addShiftMember,
  removeShiftMember
  
} from "../controllers/shiftController.js";

// Task controllers
import {
  getTasks,
  createTask,
  updateTask,
  updateTaskStatus,
} from "../controllers/taskController.js";

const router = express.Router();

//
// =======================
// GROUP ROUTES
// =======================
//

// Danh sách nhóm mà user đang tham gia
router.get("/", supabaseAuth, getMyGroups);

// Chi tiết nhóm
router.get("/:id", supabaseAuth, getGroupById);

// Tạo nhóm
router.post("/", supabaseAuth, createGroup);

// Cập nhật nhóm
router.patch(
  "/:id",
  supabaseAuth,
  requirePermission("group.update"),
  updateGroup
);

// Xóa nhóm
router.delete(
  "/:id",
  supabaseAuth,
  requirePermission("group.delete"),
  deleteGroup
);


//
// =======================
// MEMBERS ROUTES
// =======================
//

router.get("/:id/members", supabaseAuth, getMembers);
router.post("/:id/members", supabaseAuth, addMember);
router.delete("/:id/members/:memberId", supabaseAuth, removeMember);


//
// =======================
// SHIFTS ROUTES
// =======================
//

// Lấy tất cả ca trực trong nhóm
router.get("/:groupId/shifts", supabaseAuth, getShifts);

// Thêm ca trực
router.post("/:groupId/shifts", supabaseAuth, createShift);

// Update ca trực
router.patch("/:groupId/shifts/:shiftId", supabaseAuth, updateShift);

// Xóa ca trực
router.delete("/:groupId/shifts/:shiftId", supabaseAuth, deleteShift);

// Shift members
router.post("/:groupId/shifts/:shiftId/members", supabaseAuth, addShiftMember);
router.delete("/:groupId/shifts/:shiftId/members/:userId", supabaseAuth, removeShiftMember);


// Shift members
//router.get("/:id/shifts/:shiftId/members", supabaseAuth, getShiftMembers);
//router.post("/:id/shifts/:shiftId/members", supabaseAuth, addShiftMember);
//router.delete(
 // "/:id/shifts/:shiftId/members/:userId",
 // supabaseAuth,
 // removeShiftMember
//);


//
// =======================
// TASK ROUTES
// =======================
//

// Lấy task trong nhóm
router.get("/:id/tasks", supabaseAuth, getTasks);

// Thêm task
router.post("/:id/tasks", supabaseAuth, createTask);

// Update task
router.patch("/:id/tasks/:taskId", supabaseAuth, updateTask);

// Update task status
router.patch("/:id/tasks/:taskId/status", supabaseAuth, updateTaskStatus);
export default router;
