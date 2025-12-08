import express from "express";
import {
  streamNotifications,
  sendNotification
} from "../controllers/notificationController.js";

const router = express.Router();

router.get("/stream", streamNotifications);
router.post("/", sendNotification);  // tuỳ chọn lấy quyền

export default router;
