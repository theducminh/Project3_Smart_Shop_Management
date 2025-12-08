// backend/controllers/shiftController.js
import { supabase } from "../db.js";

// =====================
// CREATE SHIFT
// =====================
export const createShift = async (req, res) => {
  try {
    const groupId = req.params.id;
    const { title, start_time, end_time, assigned_to } = req.body;

    if (!title || !start_time || !end_time)
      return res.status(400).json({ error: "Missing required fields" });

    // Insert shift
    const { data, error } = await supabase
      .from("shifts")
      .insert([{
        group_id: groupId,
        title,
        start_time,
        end_time,
        assigned_to,
        created_at: new Date(),
      }])
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Shift created", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// GET ALL SHIFTS OF GROUP
// =====================
export const getShifts = async (req, res) => {
  try {
    const groupId = req.params.id;

    const { data, error } = await supabase
      .from("shifts")
      .select(`
        id, title, start_time, end_time, created_at,
        assigned_user:shifts_assigned_to_fkey ( id, full_name, email )
      `)
      .eq("group_id", groupId)
      .order("start_time", { ascending: true });

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Shifts fetched", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// UPDATE SHIFT
// =====================
export const updateShift = async (req, res) => {
  try {
    const groupId = req.params.id;
    const shiftId = req.params.shiftId;
    const { title, start_time, end_time, assigned_to } = req.body;

    const updates = { updated_at: new Date() };
    if (title) updates.title = title;
    if (start_time) updates.start_time = start_time;
    if (end_time) updates.end_time = end_time;
    if (assigned_to) updates.assigned_to = assigned_to;

    const { data, error } = await supabase
      .from("shifts")
      .update(updates)
      .eq("id", shiftId)
      .eq("group_id", groupId)
      .select()
      .single();

    if (!data) return res.status(404).json({ error: "Shift not found" });
    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Shift updated", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// DELETE SHIFT
// =====================
export const deleteShift = async (req, res) => {
  try {
    const groupId = req.params.id;
    const shiftId = req.params.shiftId;

    const { data, error } = await supabase
      .from("shifts")
      .delete()
      .eq("id", shiftId)
      .eq("group_id", groupId)
      .select();

    if (!data) return res.status(404).json({ error: "Shift not found" });
    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Shift deleted" });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

