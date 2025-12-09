import express from "express";
import { supabaseAdmin } from "../db.js";

import { supabaseAuth } from "../middlewares/supabaseAuth.js";

const router = express.Router();
/**
 * GET /api/notifications
 * query: user_id (bắt buộc)
 * lấy tất cả thông báo của user
 */
// GET /api/notifications
router.get("/", async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});


// POST /api/notifications
router.post("/", supabaseAuth, async (req, res) => {
  const { title, message, type } = req.body; // thêm liên kết
  try {
    const { data, error } = await supabaseAdmin
      .from("notifications")
      .insert([
        {
          title,
          message,
          type,
          created_at: new Date(),
        },
      ])
      .select()
      .single();
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});
export default router;