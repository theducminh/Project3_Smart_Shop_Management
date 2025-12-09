// frontend/src/layouts/DashboardLayout.jsx
import React, { useState, useMemo } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar/Sidebar";
import Header from "../components/Header/Header";
import Footer from "../components/Footer";
import { socket } from "../socket/index1.js";
import apiClient from "../api/apiClient";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const username = localStorage.getItem("loggedInUsername");

  // State đổi mật khẩu
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showChangePwd, setShowChangePwd] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyCode, setVerifyCode] = useState("");

  // Map route -> tên hiển thị
  const categoryName = useMemo(() => {
    const map = {
      "/": "Trang chủ",
      "/employees": "Quản lý nhân viên",
      "/products": "Quản lý sản phẩm",
      "/orders": "Quản lý đơn hàng",
      "/nlp": "Mô hình hóa dữ liệu",
      "/customers": "Quản lý khách hàng",
      "/suppliers": "Quản lý nhà cung cấp",
      "/groups": "Quản lý nhóm",
      "/groups/members": "Thành viên nhóm",
      "/groups/shifts": "Ca làm nhóm",
      "/groups/tasks": "Nhiệm vụ nhóm",
    };
    return map[location.pathname] || "Trang chủ";
  }, [location.pathname]);

  // Xử lý đổi mật khẩu
  const handleChangePassword = async (e) => {
  e.preventDefault();

  if (!oldPassword || !newPassword || !confirmPassword) {
    toast.error("Vui lòng điền đầy đủ thông tin!");
    return;
  }
  if (newPassword !== confirmPassword) {
    toast.error("Mật khẩu mới và xác nhận không khớp!");
    return;
  }

  setLoading(true);
  try {
    const email = localStorage.getItem("userEmail");
    if (!email) {
      toast.error("Không tìm thấy email người dùng!");
      return;
    }

    // Gửi verification code
    const response = await apiClient.post("/api/auth/send-verification-code", { email });

    if (!email) {
      toast.error("Không tìm thấy email người dùng!");
      return;
    }

    if (response.status !== 200) {
      toast.error("Không gửi được mã xác thực!");
      return;
    }


    toast.info("Vui lòng kiểm tra email để nhận mã xác thực!");

    setShowChangePwd(false);        // đóng modal đổi mật khẩu
    setShowVerifyModal(true);       // mở modal nhập mã
  } catch (err) {
    toast.error(err.response?.data?.error || "Không gửi được mã xác thực!");
    console.log(err);
  } finally {
    setLoading(false);
  }
};

const handleVerifyCodeSubmit = async () => {
  if (!verifyCode.trim()) {
    toast.error("Vui lòng nhập mã xác thực!");
    return;
  }

  try {
    setLoading(true);
    const email = localStorage.getItem("userEmail");
    const token = localStorage.getItem("token");

    await apiClient.post(
      "/api/auth/change-password",
      { email: email, oldPassword: oldPassword, newPassword: newPassword, code: verifyCode.trim() },
      { headers: { Authorization: `Bearer ${token}` } }
    );

     toast.success("Đổi mật khẩu thành công!  Vui lòng đăng nhập lại.");

     // 2. Đăng xuất LOCAL (không gọi API logout)
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userEmail");

    // Xóa token trong axios
    delete apiClient.defaults.headers.common["Authorization"];

    // 3. Reset state giao diện
    setVerifyCode("");
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowVerifyModal(false);
    setShowChangePwd(false);

    // 4. Điều hướng về login
    navigate("/login");

  } catch (err) {
    toast.error(err.response?.data?.error || "Mã xác thực không đúng!");
    console.log(err);
  }
};



  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar />

      {/* Nội dung chính */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <Header
          username={username}
          categoryName={categoryName}
          socket={socket}
          onGetInfo={() => {
            navigate("/profile");
            toast.info("Chuyển đến trang thông tin cá nhân");
          }}
          onLogout={async () => {
            try {
              await apiClient.post("/api/auth/logout",{
                refreshToken: localStorage.getItem("refreshToken"),
              });
              localStorage.removeItem("loggedInUsername");
              localStorage.removeItem("token");
              localStorage.removeItem("refreshToken");
              localStorage.removeItem("user");
              localStorage.removeItem("role");
              navigate("/login", { replace: true });
              toast.success("Đăng xuất thành công!");
            } catch (err) {
              toast.error(err.response?.data?.error || "Đăng xuất thất bại!");
            }
          }}
          onChangePassword={() => setShowChangePwd(true)}
        />

        {/* Nội dung chính + Outlet */}
        <main className="flex-1 p-6 flex flex-col overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-md mt-4 p-6 flex-1 overflow-y-auto min-h-[60vh]">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <Footer className="py-2 px-4 mt-4 text-center" />
      </div>

      {/* Modal đổi mật khẩu */}
      {showChangePwd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h2 className="text-lg font-semibold mb-4">Đổi mật khẩu</h2>
            <input
              type="password"
              placeholder="Mật khẩu cũ"
              className="w-full border p-2 mb-3 rounded"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
            />
            <input
              type="password"
              placeholder="Mật khẩu mới"
              className="w-full border p-2 mb-3 rounded"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <input
              type="password"
              placeholder="Xác nhận mật khẩu mới"
              className="w-full border p-2 mb-3 rounded"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowChangePwd(false)}
                className="px-3 py-1 rounded border"
              >
                Hủy
              </button>
              <button
                onClick={handleChangePassword}
                className="px-3 py-1 rounded bg-blue-500 text-white hover:bg-blue-600"
              >
                {loading ? "Đang xử lý..." : "Đổi mật khẩu"}
              </button>
            </div>
          </div>
        </div>
      )}
      {showVerifyModal && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white p-6 rounded-lg w-96">
      <h2 className="text-lg font-semibold mb-4">Xác thực Email</h2>
      <p className="mb-3 text-sm text-gray-600">
        Vui lòng nhập mã gồm 6 chữ số đã được gửi đến email của bạn.
      </p>

      <input
        type="text"
        placeholder="Nhập mã xác thực"
        className="w-full border p-2 mb-3 rounded"
        value={verifyCode}
        onChange={(e) => setVerifyCode(e.target.value)}
      />

      <div className="flex justify-end gap-2">
        <button
          onClick={() => setShowVerifyModal(false)}
          className="px-3 py-1 rounded border"
        >
          Hủy
        </button>
        <button
          onClick={handleVerifyCodeSubmit}
          className="px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700"
        >
          Xác nhận
        </button>
      </div>
    </div>
  </div>
)}
       {/* ToastContainer */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </div>
  );
};

export default DashboardLayout;
