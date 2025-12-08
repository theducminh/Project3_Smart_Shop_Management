import React, { useEffect, useState } from "react";
import apiClient from "../api/apiClient";
import { toast } from "react-toastify";

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    setLoading(true);
    ;
    try {
      const res = await apiClient.get("/api/auth", { headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },}); 
      setUser(res.data.user);
    } catch (err) {
      toast.error(err.response?.data?.error || "Không thể tải thông tin người dùng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  if (loading) return <p className="text-center mt-10">Đang tải...</p>;
  if (!user) return <p className="text-center mt-10">Không có thông tin người dùng</p>;

  // Thay vì chỉ dùng user_metadata, ưu tiên profile
  const profile = user.profile || {};
  const metadata = user.user_metadata || {};

  // Lấy avatar
  const avatarUrl = profile.photoUrl || metadata.photoUrl || "/default-avatar.png";

  return (
    <div className="max-w-lg mx-auto mt-10 p-6 bg-white rounded-xl shadow-lg">
      <div className="flex flex-col items-center">
        <img
          src={avatarUrl}
          alt="Ảnh đại diện"
          className="w-24 h-24 rounded-full object-cover border"
        />
        <h2 className="mt-4 text-xl font-bold">
          {profile.fullname || metadata.fullname || metadata.name || "Chưa cập nhật"}
        </h2>
        <p className="text-gray-500">{user.email}</p>
      </div>

      <div className="mt-6 space-y-3">
        <div className="flex justify-between">
          <span className="font-medium text-gray-700">Giới tính:</span>
          <span>{profile.gender || metadata.gender || "Chưa cập nhật"}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-medium text-gray-700">Ngày sinh:</span>
          <span>
            {profile.birthDate || metadata.birthDate
              ? new Date(profile.birthDate || metadata.birthDate).toLocaleDateString()
              : "Chưa cập nhật"}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="font-medium text-gray-700">Vai trò:</span>
          <span>{ metadata.role }</span>
        </div>
        <div className="flex justify-between">
          <span className="font-medium text-gray-700">Ngày tạo tài khoản:</span>
          <span>{user.created_at ? new Date(user.created_at).toLocaleString() : "Chưa cập nhật"}</span>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
