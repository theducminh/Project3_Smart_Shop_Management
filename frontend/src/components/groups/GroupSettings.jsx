// components/groups/GroupSettings.jsx
import { useState, useEffect } from "react";
import apiClient from "../../api/apiClient";
import { toast } from "react-toastify";

export default function GroupSettings({ groupId }) {
  const [group, setGroup] = useState(null);

  const fetchGroup = async () => {
    try {
      const res = await apiClient.get(`/api/groups/${groupId}`);
      setGroup(res.data?.data);
    } catch {
      toast.error("Không tải được thông tin nhóm");
    }
  };

  const save = async () => {
    try {
      await apiClient.patch(`/api/groups/${groupId}`, {
        name: group.name,
        description: group.description,
      });
      toast.success("Đã lưu thay đổi");
      fetchGroup();
      window.location.reload();
    } catch(error) {
      console.error("Failed to save group settings", error);
      toast.error("Không thể lưu");
    }
  };

  const remove = async () => {
    if (!confirm("Xóa nhóm?")) return;
    try {
      await apiClient.delete(`/api/groups/${groupId}`);
      toast.success("Đã xóa nhóm");
      window.location.href = "/groups";
    } catch {
      toast.error("Không thể xóa nhóm");
    }
  };

  useEffect(() => {
    if (groupId) fetchGroup();
  }, [groupId]);

  if (!group) return <p>Đang tải...</p>;

  return (
    <div className="p-4 bg-white rounded shadow max-w-lg">
      <h3 className="text-xl font-semibold mb-4">Cài đặt nhóm</h3>

      <label className="font-medium">Tên nhóm</label>
      <input
        className="border p-2 w-full rounded mb-3"
        value={group.name}
        onChange={(e) => setGroup({ ...group, name: e.target.value })}
      />

      <label className="font-medium">Mô tả</label>
      <textarea
        className="border p-2 w-full rounded mb-3"
        rows="3"
        value={group.description}
        onChange={(e) => setGroup({ ...group, description: e.target.value })}
      />

      <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={save}>
        Lưu thay đổi
      </button>

      <div className="mt-6">
        <button className="bg-red-600 text-white px-4 py-2 rounded" onClick={remove}>
          Xóa nhóm
        </button>
      </div>
    </div>
  );
}
