import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import apiClient from "../api/apiClient";
import { toast } from "react-toastify";

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState("login");

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState(""); 
  const [fullname, setFullname] = useState(""); 
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [gender, setGender] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [photoFile, setPhotoFile] = useState(null); 

  const [loading, setLoading] = useState(false);
  const [showVerifyEmail, setShowVerifyEmail] = useState(false);

  // ===== Kiểm tra verify query =====
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("verified") === "true") {
      toast.success("Xác thực email thành công! Bạn có thể đăng nhập ngay.");
      navigate("/login", { replace: true });
    }
  }, [location.search]);

  // ===== LOGIN =====
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {

      const res = await apiClient.post("/api/auth/login", { email, password });
      const user = res.data.user;
      const mergedUser = { ...user, ...user.profile, ...user.user_metadata };
      localStorage.setItem("loggedInUsername", mergedUser.username);
      localStorage.setItem("user", JSON.stringify(mergedUser));
      localStorage.setItem("token", res.data.session.access_token);
      console.log("Access Token:",localStorage.getItem("token"));
      localStorage.setItem("refreshToken", res.data.session.refresh_token);
      localStorage.setItem("userEmail", mergedUser.email);
      localStorage.setItem("role", mergedUser.role);
      navigate("/", { replace: true });
      toast.success("Đăng nhập thành công!");

      
    } catch (err) {
      toast.error(err.response?.data?.error || "Đăng nhập thất bại!");
    } finally {
      setLoading(false);
    }
  };

  // ===== REGISTER =====
  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      return toast.error("Mật khẩu xác nhận không trùng!");
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("email", email);
      formData.append("password", password);
      formData.append("username", username);
      formData.append("fullname", fullname);
      formData.append("gender", gender);
      formData.append("birthDate", birthDate);
      if (photoFile) formData.append("photoFile", photoFile);

      await apiClient.post("/api/auth", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setShowVerifyEmail(true);
      toast.info("Đăng ký thành công! Vui lòng kiểm tra email để xác thực tài khoản.");

    } catch (err) {
      toast.error(err.response?.data?.error || "Đăng ký thất bại!");
    } finally {
      setLoading(false);
    }
  };

  // ===== UI chờ xác thực email =====
  if (showVerifyEmail) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="bg-white p-8 rounded-xl shadow-lg w-96 text-center">
          <h2 className="text-xl font-semibold mb-4">Xác thực email</h2>
          <p className="mb-4">
            Vui lòng kiểm tra email <strong>{email}</strong> để xác thực tài khoản.
          </p>
          <p className="text-sm text-gray-500 mb-4">
            Sau khi xác thực, bạn có thể đăng nhập.
          </p>
          <button
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
            onClick={() => { setShowVerifyEmail(false); setActiveTab("login"); }}
          >
            Quay lại đăng nhập
          </button>
        </div>
      </div>
    );
  }

  // ===== UI LOGIN & REGISTER FORM =====
  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-lg w-96">
        {/* Tabs */}
        <div className="flex mb-6 border-b">
          <button
            className={`flex-1 pb-2 text-lg font-semibold ${
              activeTab === "login" ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-500"
            }`}
            onClick={() => setActiveTab("login")}
          >
            Đăng nhập
          </button>
          <button
            className={`flex-1 pb-2 text-lg font-semibold ${
              activeTab === "register" ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-500"
            }`}
            onClick={() => setActiveTab("register")}
          >
            Đăng ký
          </button>
        </div>

        {/* LOGIN FORM */}
        {activeTab === "login" && (
          <form onSubmit={handleLogin}>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              className="w-full border p-2 rounded mb-4"
              placeholder="Nhập email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label className="block text-sm font-medium mb-1">Mật khẩu</label>
            <input
              type="password"
              className="w-full border p-2 rounded mb-6"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
            >
              {loading ? "Đang xử lý..." : "Đăng nhập"}
            </button>
          </form>
        )}

        {/* REGISTER FORM */}
        {activeTab === "register" && (
          <form onSubmit={handleRegister} encType="multipart/form-data" className="grid grid-cols-2 gap-4">
            {/* ... các input như hiện tại ... */}
            <div className="flex flex-col">
              <label className="block text-sm font-medium mb-1">Tên hiển thị</label>
              <input
                type="text"
                className="border p-2 rounded mb-4"
                placeholder="Tên đăng nhập"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />

              <label className="block text-sm font-medium mb-1">Họ và tên</label>
              <input
                type="text"
                className="border p-2 rounded mb-4"
                placeholder="Họ tên"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
              />

              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                className="border p-2 rounded mb-4"
                placeholder="Nhập email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <label className="block text-sm font-medium mb-1">Mật khẩu</label>
              <input
                type="password"
                className="border p-2 rounded mb-4"
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <label className="block text-sm font-medium mb-1">Xác nhận mật khẩu</label>
              <input
                type="password"
                className="border p-2 rounded mb-4"
                placeholder="Nhập lại mật khẩu"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <div className="flex flex-col">
              <label className="block text-sm font-medium mb-1">Giới tính</label>
              <select
                className="border p-2 rounded mb-4"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">Chọn giới tính</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>

              <label className="block text-sm font-medium mb-1">Ngày sinh</label>
              <input
                type="date"
                className="border p-2 rounded mb-4"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
              />

              <label className="block text-sm font-medium mb-1">Ảnh đại diện</label>
              <input
                type="file"
                className="border p-2 rounded mb-4"
                accept="image/*"
                onChange={(e) => setPhotoFile(e.target.files[0])}
              />

              <div className="col-span-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600"
                >
                  {loading ? "Đang xử lý..." : "Đăng ký"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
