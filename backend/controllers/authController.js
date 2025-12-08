// controllers/authController.js
import { supabase, supabaseAdmin } from "../db.js";
import { v4 as uuidv4 } from "uuid";
import { sendVerificationCodeService, verifyCodeService } from "../services/authService.js";


export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email and password required" });

  try {
    // 1️⃣ Đăng nhập bằng Supabase Auth
    const { data: signInData, error: signInError } =
      await supabase.auth.signInWithPassword({ email, password });

    if (signInError || !signInData.user)
      return res.status(401).json({ error: signInError?.message || "Login failed" });

    const authUser = signInData.user;

    // 2️⃣ Lấy profile từ bảng users
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("*")
      .eq("id", authUser.id)
      .single();

    if (profileError)
      return res.status(400).json({ error: "User profile not found" });

    // 3️⃣ Trả gộp thông tin Auth + profile
    const fullUser = {
      ...authUser,   // email, id, user_metadata…
      profile,       // fullname, username, photoUrl…
    };

    // 4️⃣ Trả token (optional) + full user
    return res.json({
      message: "Login success",
      session: signInData.session,  // access_token, refresh_token
      user: fullUser
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const register = async (req, res) => {
  try {
    const {
      email,
      password,
      username,
      fullname,
      role = "user",
      language = "vi",
      gender,
      countryCode = "VN",
      timezone = 7,
      birthDate
    } = req.body;
    console.log("Register body:", req.body);
    console.log("Register file:", req.file);

    // Validate input
    if (!email || !password || !fullname || !username || !gender || !birthDate) {
      return res.status(400).json({ error: "Vui lòng nhập đầy đủ thông tin." });
    }

    // Create deviceId
    const deviceId = uuidv4();

    // ===== 1) CREATE AUTH USER =====
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: "http://localhost:3000/verify-email", // link redirect sau khi xác thực email
        data: {
          username,
          fullname,
          gender,
          birthDate,
          role,
          language,
          countryCode,
          timezone,
          deviceId
        }
      }
    });

    if (signUpError) {
      return res.status(400).json({ error: signUpError.message });
    }

    const userId = signUpData.user.id;

    // ===== 2) UPLOAD AVATAR =====
    let photoUrl = null;
    if (req.file) {
  const filePath = `public/${Date.now()}_${req.file.originalname}`;

  const { data: uploadData, error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, req.file.buffer, { contentType: req.file.mimetype });

  console.log("Upload result:", uploadData, uploadError);

    if (uploadData.error) {
      console.error("Upload avatar error:", uploadData.error);
      return res.status(400).json({ error: "Upload avatar failed" });
    }
  // Lấy public URL
  const { data: publicUrlData } = supabase
    .storage
    .from("avatars")
    .getPublicUrl(filePath);

  photoUrl = publicUrlData.publicUrl;
  
  console.log("Avatar public URL:", photoUrl);
}


    // ===== 3) INSERT USER PROFILE =====
    const { error: dbError } = await supabase
      .from("users")
      .insert([
        {
          id: userId,
          email,
          fullname,
          username,
          role,
          language,
          gender,
          countryCode,
          timezone: timezone.toString(),
          birthDate: new Date(birthDate).toISOString().split("T")[0],
          photoUrl,
          deviceId,
          isActivated: true,
          isVerified: false,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]);

    if (dbError) {
      console.error("DB Insert error:", dbError);
      return res.status(400).json({ "Lỗi thêm vào bảng user": dbError });
    }

    return res.json({
      message: "Đăng ký thành công.",
      user: signUpData.user
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Lỗi server." });
  }
};



export const logout = async (req, res) => {
  const token = req.body.refreshToken;

  if (!token)
    return res.status(400).json({ error: "Missing access token" });

  const { error } = await supabase.auth.signOut({ accessToken: token });

  if (error) return res.status(400).json({ error: error.message });

  return res.json({ message: "Logged out" });
};


export const refreshToken = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: "refreshToken required" });

  try {
    const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: "Token refreshed", session: data.session });

    console.log(data.session.access_token);  // JWT

  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
};





export const verifyEmail = async (req, res) => {
  const { code, token } = req.body;
  if (!code || !token) return res.status(400).json({ error: "Code and token required" });

  try {
    const { data, error } = await supabase.auth.verify
    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: "Email verified", user: data.user });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
};

export const sendVerificationCode = async (req, res) => {
  try {
    const data = await sendVerificationCodeService(req.body.email);
    res.json({ message: "Verification code sent", data });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};


export const changePassword = async (req, res) => {
  const { email, oldPassword, newPassword, code } = req.body;

  if (!email || !oldPassword || !newPassword || !code)
    return res.status(400).json({ error: "Missing fields" });

  try {
    // kiểm tra OTP
    await verifyCodeService(email, code);

    // Kiểm tra old password
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password: oldPassword
    });

    if (loginError) return res.status(400).json({ error: "Mật khẩu cũ sai" });

    // Lấy user
    const { data: authUser } = await supabase.auth.getUser();

    // Update password
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      authUser.user.id,
      { password: newPassword }
    );

    if (updateError)
      return res.status(400).json({ error: updateError.message });

    return res.json({ message: "Đổi mật khẩu thành công" });

  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};



export const getUser = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    // 1) Lấy user từ Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.getUserById(userId);
    if (authError || !authData?.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const authUser = authData.user;


    // 2) Lấy user profile từ bảng public.users
    const { data: profile, error: dbError } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();

    if (dbError) {
      return res.status(400).json({ error: "User not found in database" });
    }

    // 3) Trả gộp 2 loại dữ liệu
    return res.json({
      user: {
        ...authUser,  // email, user_metadata, id…
        profile       // fullname, username, avatar…
      }
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};


export const deleteUser = async (req, res) => {
  try {
    const { data, error } = await supabase.auth.admin.deleteUser(req.user.id);
    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: "User deleted", data });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
};