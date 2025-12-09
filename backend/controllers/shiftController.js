// backend/controllers/shiftController.js
import { supabase } from "../db.js";

/// =====================
// CREATE SHIFT
// =====================
export const createShift = async (req, res) => {
  try {
    const groupId = req.params.id;
    const { name, start_time, end_time } = req.body;

    if (!name || !start_time || !end_time)
      return res.status(400).json({ error: "Missing required fields" });

    // Tạo shift
    const { data: shift, error } = await supabase
      .from("shifts")
      .insert([{ group_id: groupId, name, start_time, end_time, created_by: req.user.id }])
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Shift created", data: shift });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};


// =====================
// GET ALL SHIFTS OF GROUP
// =====================
// GET tất cả shifts trong nhóm, kèm members
// backend/controllers/shiftController.js
export const getShifts = async (req, res) => {
  try {
    const { groupId } = req.params;

    const { data, error } = await supabase
      .from("shifts")
      .select(`
        id, name, start_time, end_time, created_at,
        members:shift_members_shift_id_fkey!inner (
          user_id, role,
          user:shift_members_user_id_fkey (id, fullname, email)
        )
      `)
      .eq("group_id", groupId)
      .order("start_time", { ascending: true });

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: "Shifts fetched", data });
  } catch (err) {
    console.error("Get shifts error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
// =====================
// UPDATE SHIFT
// =====================
export const updateShift = async (req, res) => {
  try {
    const { id: groupId, shiftId } = req.params;
    const { name, start_time, end_time, memberIds } = req.body;

    const updates = {};
    if (name) updates.name = name;
    if (start_time) updates.start_time = start_time;
    if (end_time) updates.end_time = end_time;

    const { data: shift, error } = await supabase
      .from("shifts")
      .update(updates)
      .eq("id", shiftId)
      .eq("group_id", groupId)
      .select()
      .single();

    if (!shift) return res.status(404).json({ error: "Shift not found" });
    if (error) return res.status(400).json({ error: error.message });

    // Cập nhật members
    if (Array.isArray(memberIds)) {
      // Xóa members cũ
      await supabase.from("shift_members").delete().eq("shift_id", shiftId);
      // Thêm members mới
      const membersData = memberIds.map((user_id) => ({
        shift_id: shiftId,
        user_id,
        role: "member",
      }));
      await supabase.from("shift_members").insert(membersData);
    }

    res.json({ message: "Shift updated", data: shift });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// DELETE SHIFT
// =====================
export const deleteShift = async (req, res) => {
  try {
    const { id: groupId, shiftId } = req.params;

    const { data, error } = await supabase
      .from("shifts")
      .delete()
      .eq("id", shiftId)
      .eq("group_id", groupId)
      .select();

    if (!data?.length) return res.status(404).json({ error: "Shift not found" });
    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Shift deleted", data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// ADD MEMBER TO SHIFT
// =====================
export const addShiftMember = async (req, res) => {
  try {
    const { shiftId } = req.params;
    const { usernameOrFullname } = req.body;

    // Tìm user theo username hoặc fullname
    const { data: users, error: userErr } = await supabase
      .from("users")
      .select("id, fullname, username")
      .or(`username.eq.${usernameOrFullname},fullname.eq.${usernameOrFullname}`)
      .limit(1);

    if (userErr) return res.status(400).json({ error: userErr.message });
    if (!users?.length) return res.status(404).json({ error: "User not found" });

    const user = users[0];

    // Thêm vào shift_members
    const { data, error } = await supabase
      .from("shift_members")
      .insert([{ shift_id: shiftId, user_id: user.id, role: "member" }])
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Member added", data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// REMOVE MEMBER FROM SHIFT
// =====================
export const removeShiftMember = async (req, res) => {
  try {
    const { shiftId, userId } = req.params;

    const { data, error } = await supabase
      .from("shift_members")
      .delete()
      .eq("shift_id", shiftId)
      .eq("user_id", userId)
      .select();

    if (!data?.length) return res.status(404).json({ error: "Member not found in shift" });
    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Member removed" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};
