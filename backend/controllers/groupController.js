//backend/controllers/groupController.js
// backend/controllers/groupController.js
import { supabase, supabaseAdmin } from "../db.js";

// =====================
// GET GROUPS OF USER
// =====================
export const getMyGroups = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data, error } = await supabase
      .from("group_members")
      .select(`
        role,
        group:group_members_group_id_fkey (
          id, name, description, created_by, created_at
        )
      `)
      .eq("user_id", userId);

    if (error) return res.status(400).json({ error: error.message });

    const groups = data
      .filter(r => r.group)
      .map(r => ({
        id: r.group.id,
        name: r.group.name,
        description: r.group.description,
        created_by: r.group.created_by,
        created_at: r.group.created_at,
        role: r.role,
      }));

    res.json({ message: "Fetched groups", data: groups });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// GET GROUP BY ID
// =====================
export const getGroupById = async (req, res) => {
  try {
    const groupId = req.params.id;

    const { data, error } = await supabase
      .from("groups")
      .select("id, name, description, created_by, created_at")
      .eq("id", groupId)
      .single();

    if (error || !data)
      return res.status(404).json({ error: "Group not found" });

    res.json({ message: "Group fetched", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

  // =====================
  // CREATE GROUP
  // =====================
  export const createGroup = async (req, res) => {
    try {
      const { name, description } = req.body;
      const userId = req.user.id;

      const { data: group, error } = await supabase
        .from("groups")
        .insert([{
          name,
          description,
          created_by: userId,
          created_at: new Date(),
        }])
        .select()
        .single();

      if (error) return res.status(400).json({ error: error.message });

      await supabase
        .from("group_members")
        .insert([{
          group_id: group.id,
          user_id: userId,
          role: "owner",
          created_at: new Date(),
        }]);

      res.json({ message: "Group created", data: group });
    } catch {
      res.status(500).json({ error: "Internal server error" });
    }
  };

// =====================
// UPDATE GROUP
// =====================
export const updateGroup = async (req, res) => {
  try {
    const groupId = req.params.id;
    console.log("Updating group with ID:", groupId);
    const { name, description } = req.body;

    const updates = { created_at: new Date()};
    if (name) updates.name = name;
    if (description) updates.description = description;

    const { data, error } = await supabase
      .from("groups")
      .update(updates)
      .eq("id", groupId)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    if (!data) return res.status(404).json({ error: "Group not found" });

    res.json({ message: "Group updated", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// DELETE GROUP
// =====================
export const deleteGroup = async (req, res) => {
  try {
    const groupId = req.params.id;

    const { data, error } = await supabase
      .from("groups")
      .delete()
      .eq("id", groupId)
      .select();

    if (error) return res.status(400).json({ error: error.message });
    if (!data) return res.status(404).json({ error: "Group not found" });

    res.json({ message: "Group deleted" });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// MEMBERS — LIST
// =====================
export const getMembers = async (req, res) => {
  try {
    const groupId = req.params.id;

    const { data, error } = await supabase
      .from("group_members")
      .select(`
        id, user_id, role, created_at,
        users:group_members_user_id_fkey ( id, full_name, email )
      `)
      .eq("group_id", groupId);

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Members fetched", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// MEMBERS — ADD
// =====================
export const addMember = async (req, res) => {
  try {
    const groupId = req.params.id;
    const { userId, role = "member" } = req.body;

    const { data: exists } = await supabase
      .from("group_members")
      .select("id")
      .eq("group_id", groupId)
      .eq("user_id", userId)
      .maybeSingle();

    if (exists)
      return res.status(400).json({ error: "Member already exists" });

    const { data, error } = await supabase
      .from("group_members")
      .insert([{
        group_id: groupId,
        user_id: userId,
        role,
        created_at: new Date(),
      }])
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: "Member added", data });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// MEMBERS — REMOVE
// =====================
export const removeMember = async (req, res) => {
  try {
    const groupId = req.params.id;
    const userId = req.params.memberId;

    const { data, error } = await supabase
      .from("group_members")
      .delete()
      .eq("group_id", groupId)
      .eq("user_id", userId)
      .select();

    if (error) return res.status(400).json({ error: error.message });
    if (!data) return res.status(404).json({ error: "Member not found" });

    res.json({ message: "Member removed" });
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
};
