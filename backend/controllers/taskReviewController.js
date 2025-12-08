//backend/controllers/taskReviewController.js

import { supabase } from "../db.js";

// =====================
// GET REVIEWS
// =====================
export const getReviewsByTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const { data, error } = await supabase
      .from("task_reviews")
      .select(`
        id, task_id, rating, comment, created_at,
        reviewer:reviewer_id (
          id, full_name, email
        )
      `)
      .eq("task_id", taskId)
      .order("created_at");

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Fetched reviews", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// CREATE REVIEW
// =====================
export const createReview = async (req, res) => {
  try {
    const { taskId, rating, comment } = req.body;
    const reviewerId = req.user.id;

    const { data, error } = await supabase
      .from("task_reviews")
      .insert([{
        task_id: taskId,
        reviewer_id: reviewerId,
        rating,
        comment,
        created_at: new Date(),
      }])
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Review created", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};
