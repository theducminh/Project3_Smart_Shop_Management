// middlewares/supabaseAuth.js
import { supabaseAdmin } from "../db.js";

export const supabaseAuth = async (req, res, next) => {
  try {
    const Authorization = req.headers.authorization;
    if (!Authorization) {
      return res.status(401).json({ error: "Missing Authorization header" });
    }

    const token = Authorization.replace("Bearer ", "").trim();

    // Verify token bằng service role
    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    // Attach user vào request
    req.user = data.user;

    next();
  } catch (err) {
    console.error("Auth Middleware Error:", err);
    return res.status(500).json({ error: "Auth middleware failure" });
  }
};
