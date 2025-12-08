// backend/controllers/taskController.js
import { supabase } from "../db.js";

// =====================
// CREATE TASK
// =====================
export const createTask = async (req, res) => {
  try {
    const groupId = req.params.id;
    const { title, description, assigned_to, due_date } = req.body;

    if (!title) return res.status(400).json({ error: "Title is required" });

    const { data, error } = await supabase
      .from("tasks")
      .insert([{
        group_id: groupId,
        title,
        description,
        assigned_to,
        due_date,
        status: "pending",
        created_at: new Date(),
      }])
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Task created", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// GET ALL TASKS IN GROUP
// =====================
export const getTasks = async (req, res) => {
  try {
    const groupId = req.params.id;

    const { data, error } = await supabase
      .from("tasks")
      .select(`
        id, title, description, status, due_date, created_at,
        assigned_user:tasks_assigned_to_fkey ( id, full_name, email )
      `)
      .eq("group_id", groupId)
      .order("created_at", { ascending: false });

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Tasks fetched", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// UPDATE TASK STATUS
// =====================
export const updateTaskStatus = async (req, res) => {
  try {
    const taskId = req.params.taskId;
    const { status } = req.body;

    if (!status)
      return res.status(400).json({ error: "status is required" });

    const { data, error } = await supabase
      .from("tasks")
      .update({
        status,
        updated_at: new Date(),
      })
      .eq("id", taskId)
      .select()
      .single();

    if (!data) return res.status(404).json({ error: "Task not found" });
    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Task status updated", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// UPDATE TASK DETAILS
// =====================
export const updateTask = async (req, res) => {
  try {
    const taskId = req.params.taskId;
    const { title, description, due_date, assigned_to, status } = req.body;

    const updates = { updated_at: new Date() };
    if (title) updates.title = title;
    if (description) updates.description = description;
    if (due_date) updates.due_date = due_date;
    if (assigned_to) updates.assigned_to = assigned_to;
    if (status) updates.status = status;

    const { data, error } = await supabase
      .from("tasks")
      .update(updates)
      .eq("id", taskId)
      .select()
      .single();

    if (!data) return res.status(404).json({ error: "Task not found" });
    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Task updated", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// DELETE TASK
// =====================
export const deleteTask = async (req, res) => {
  try {
    const taskId = req.params.taskId;

    const { data, error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", taskId)
      .select();

    if (!data) return res.status(404).json({ error: "Task not found" });
    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Task deleted" });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};
