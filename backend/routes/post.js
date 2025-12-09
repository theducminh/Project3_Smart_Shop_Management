import express from "express";
import { supabaseAdmin } from "../db.js";
import { supabaseAuth } from "../middlewares/supabaseAuth.js";

const router = express.Router();

/**
 * GET /api/posts
 */
router.get("/", async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : 50;

    const { data, error } = await supabaseAdmin
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("❌ Supabase fetch posts error:", error);
      return res.status(500).json({ error: error.message });
    }

    return res.json(data);
  } catch (err) {
    console.error("❌ GET /api/posts error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * ADMIN CREATE POST
 */
router.post("/", supabaseAuth, async (req, res) => {
  try {
    if (req.user.user_metadata.role !== "admin") {
      return res.status(403).json({ error: "Only admin can post" });
    }

    const { title, content } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }

    const payload = {
      title: title.trim(),
      content: content || "",
      author_id: req.user.id,
      likes_count: 0,
      created_at: new Date().toISOString(),
    };

    const { data, error } = await supabaseAdmin
      .from("posts")
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error("❌ Supabase insert post error:", error);
      return res.status(500).json({ error: error.message });
    }

    // Emit tới tất cả user
    const io = req.app.locals.io;
    if (io) {
      io.to("general").emit("post:new", data);
      io.to("admins").emit("post:new", data);
    }

    return res.status(201).json(data);
  } catch (err) {
    console.error("❌ POST /api/posts error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * USER LIKE POST
 * - Insert vào post_likes
 * - Tăng posts.likes_count
 * - Emit thông báo 'post:liked' vào phòng admin
 */
router.post("/:id/like", supabaseAuth, async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;

    if (!postId) {
      return res.status(400).json({ error: "Missing post id" });
    }

    // Kiểm tra user đã like chưa
    const { data: existed, error: checkErr } = await supabaseAdmin
      .from("post_likes")
      .select("id")
      .eq("post_id", postId)
      .eq("user_id", userId)
      .maybeSingle();

    // lấy username và post title để emit
    const { data: userData, error: userErr } = await supabaseAdmin
      .from("users")
      .select("username")
      .eq("id", userId)
      .single();

    const { data: postData, error: postErr } = await supabaseAdmin
      .from("posts")
      .select("title")
      .eq("id", postId)
      .single();

    if (checkErr) {
      console.error("❌ Check like error:", checkErr);
      return res.status(500).json({ error: checkErr.message });
    }

    if (existed) {
      return res.status(400).json({ error: "Already liked this post" });
    }

    // 1️⃣ Insert vào bảng post_likes
    const { error: likeErr } = await supabaseAdmin
      .from("post_likes")
      .insert([
        {
          post_id: postId,
          user_id: userId,
          created_at: new Date().toISOString(),
        },
      ]);

    if (likeErr) {
      console.error("❌ Insert like error:", likeErr);
      return res.status(500).json({ error: likeErr.message });
    }

    // 2️⃣ Tăng likes_count
    const { data: updated, error: updateErr } = await supabaseAdmin.rpc(
      "increment_like",
      { post_id_input: postId }
    );

    if (updateErr) {
      console.error("❌ Update likes_count error:", updateErr);
      return res.status(500).json({ error: updateErr.message });
    }

    // 3️⃣ Emit socket tới admin
    const io = req.app.locals.io;
    if (io) {
      io.to("admins").emit("post:liked", {
        post_id: postId,
        user_id: userId,
        likes_count: updated.likes_count,
        title: updated.title,
        content: updated.content,
        username: userData?.username || "Unknown",
        title: postData?.title || "Untitled",
      });
      io.to("general").emit("post:liked", {
        post_id: postId,
        user_id: userId,
        likes_count: updated.likes_count,
        title: updated.title,
        content: updated.content,
        username: userData?.username || "Unknown",
        title: postData?.title || "Untitled",
      });
    }

    return res.json(updated);
  } catch (err) {
    console.error("❌ POST /api/posts/:id/like error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * ADMIN UPDATE POST
 * PUT /api/posts/:id
 */
router.put("/:id", supabaseAuth, async (req, res) => {
  try {
    if (req.user.user_metadata.role !== "admin") {
      return res.status(403).json({ error: "Only admin can update posts" });
    }

    const postId = req.params.id;
    const { title, content } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }

    // Kiểm tra quyền sở hữu
    const { data: existed, error: fetchErr } = await supabaseAdmin
      .from("posts")
      .select("id, author_id")
      .eq("id", postId)
      .single();

    if (fetchErr || !existed) {
      return res.status(404).json({ error: "Post not found" });
    }

    if (existed.author_id !== req.user.id) {
      return res.status(403).json({ error: "You can only edit your own posts" });
    }

    // Update
    const { data: updated, error: updateErr } = await supabaseAdmin
      .from("posts")
      .update({
        title: title.trim(),
        content: content || "",
      })
      .eq("id", postId)
      .select()
      .single();

    if (updateErr) {
      console.error("❌ Update post error:", updateErr);
      return res.status(500).json({ error: updateErr.message });
    }

    // Emit realtime
    const io = req.app.locals.io;
    if (io) {
      io.to("general").emit("post:updated", updated);
      io.to("admins").emit("post:updated", updated);
    }

    return res.json(updated);
  } catch (err) {
    console.error("❌ PUT /api/posts/:id error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});


/**
 * ADMIN DELETE POST
 * DELETE /api/posts/:id
 */
router.delete("/:id", supabaseAuth, async (req, res) => {
  try {
    if (req.user.user_metadata.role !== "admin") {
      return res.status(403).json({ error: "Only admin can delete posts" });
    }

    const postId = req.params.id;

    // Kiểm tra quyền sở hữu
    const { data: existed, error: fetchErr } = await supabaseAdmin
      .from("posts")
      .select("id, author_id")
      .eq("id", postId)
      .single();

    if (fetchErr || !existed) {
      return res.status(404).json({ error: "Post not found" });
    }

    if (existed.author_id !== req.user.id) {
      return res.status(403).json({ error: "You can only delete your own posts" });
    }

    // Xóa likes trước để tránh FK error
    await supabaseAdmin.from("post_likes").delete().eq("post_id", postId);

    // Xóa post
    const { error: deleteErr } = await supabaseAdmin
      .from("posts")
      .delete()
      .eq("id", postId);

    if (deleteErr) {
      console.error("❌ Delete post error:", deleteErr);
      return res.status(500).json({ error: deleteErr.message });
    }

    // Emit realtime
    const io = req.app.locals.io;
    if (io) {
      io.to("general").emit("post:deleted", { id: postId });
      io.to("admins").emit("post:deleted", { id: postId });
    }

    return res.json({ success: true });
  } catch (err) {
    console.error("❌ DELETE /api/posts/:id error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});


export default router;
