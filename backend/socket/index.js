import { Server as IOServer } from "socket.io";
import { supabaseAdmin } from "../db.js";

export default function setupSocket(httpServer) {
  const io = new IOServer(httpServer, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  });

  const ADMIN_ROOM = "admins";
  const GENERAL_ROOM = "general";

  // Auth socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("No token"));

      const { data, error } = await supabaseAdmin.auth.getUser(token);
      if (error || !data?.user) return next(new Error("Unauthorized"));

      socket.user = data.user;
      socket.userId = data.user.id;
      socket.role = data.user.user_metadata?.role || "user";

      console.log(`🔑 Socket authenticated: ${socket.userId}`);
      next();
    } catch (err) {
      next(new Error("Unauthorized"));
    }
  });

  // Events
  io.on("connection", (socket) => {
    console.log("⚡ Client connected:", socket.id);

    if (socket.role === "admin") {
      socket.join(ADMIN_ROOM);
      console.log(`🛠 Admin joined ADMIN room: ${socket.userId}`);
    } else {
      socket.join(GENERAL_ROOM);
      console.log(`👤 User joined GENERAL room: ${socket.userId}`);
    }

    socket.on("disconnect", () => {
      console.log("❌ Socket disconnected:", socket.id);
    });
  });

  return io;
}