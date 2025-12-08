// backend/routes/auth.js
import express from "express";
import multer from "multer";
import { register, login, logout, refreshToken, sendVerificationCode,verifyEmail, changePassword, getUser, deleteUser } from "../controllers/authController.js";
import { requirePermission } from "../middlewares/permissions.js";
import { supabaseAuth } from "../middlewares/supabaseAuth.js";
const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() }); // lưu vào memory

router.post("/login", login);
router.post("/", upload.single("photoFile"), register);
router.post("/logout", logout);
router.post("/refresh-token", refreshToken);
router.post("/send-verification-code", sendVerificationCode);
router.post("/verify-email", verifyEmail);
router.post("/change-password", changePassword);
router.get("/", supabaseAuth, getUser);
router.delete("/", requirePermission("delete_user"), deleteUser);

export default router;

