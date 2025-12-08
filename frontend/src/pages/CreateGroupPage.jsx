// frontend/src/pages/CreateGroupPage.jsx
import { useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";

export default function CreateGroupPage() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Tên nhóm không được để trống");
      return;
    }

    try {
      const res = await apiClient.post(
        "/api/groups",
        { name, description },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Tạo nhóm thành công!");

      // Điều hướng sang trang nhóm mới
      navigate(`/groups/${res.data.data.id}`);
    } catch (err) {
      console.error(err);
      toast.error("Tạo nhóm thất bại");
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 bg-white p-6 rounded-xl shadow-md">
      <h1 className="text-2xl font-bold mb-6">Tạo nhóm mới</h1>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Tên nhóm */}
        <div>
          <label className="block font-semibold mb-1">Tên nhóm</label>
          <input
            type="text"
            className="w-full p-2 border rounded"
            placeholder="Nhập tên nhóm..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* Mô tả */}
        <div>
          <label className="block font-semibold mb-1">Mô tả</label>
          <textarea
            className="w-full p-2 border rounded"
            placeholder="Nhập mô tả nhóm..."
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
        >
          Tạo nhóm
        </button>
      </form>
    </div>
  );
}
