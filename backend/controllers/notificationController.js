//backend/controllers/notificationController.js

import { supabase } from "../db.js";

// =====================
// SEND NOTIFICATION
// =====================
export const sendNotification = async (req, res) => {
  try {
    const { userId, title, message, type = "info" } = req.body;

    if (!userId || !title)
      return res.status(400).json({ error: "Missing required fields" });

    const { data, error } = await supabase
      .from("notifications")
      .insert([{
        user_id: userId,
        title,
        message,
        type,
        created_at: new Date()
      }])
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });

    return res.json({ message: "Notification sent", data });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// =====================
// SSE STREAM
// =====================
export const streamNotifications = async (req, res) => {
  try {
    const userId = req.user.id;

    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });

    const interval = setInterval(() => {
      res.write(`event: ping\ndata: {}\n\n`);
    }, 15000);

    const subscription = supabase
      .channel(`notifications_user_${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          res.write(`event: notification\ndata: ${JSON.stringify(payload.new)}\n\n`);
        }
      )
      .subscribe();

    req.on("close", () => {
      clearInterval(interval);
      supabase.removeChannel(subscription);
      res.end();
    });
  } catch {
    res.status(500).end();
  }
};
