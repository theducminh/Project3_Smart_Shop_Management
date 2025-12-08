// components/groups/GroupShifts.jsx
import { useState, useEffect } from "react";
import apiClient from "../../api/apiClient";
import { toast } from "react-toastify";

export default function GroupTasks({ groupId }) {
  const [tasks, setTasks] = useState([]);

  const fetchTasks = async () => {
    try {
      const res = await apiClient.get(`/api/groups/${groupId}/tasks`);
      setTasks(res.data?.data || []);
    } catch {
      toast.error("Không tải được danh sách công việc");
    }
  };

  useEffect(() => {
    if (groupId) fetchTasks();
  }, [groupId]);

  if (!tasks.length) return <p>Không có công việc.</p>;

  return (
    <div className="p-4 bg-white rounded shadow">
      <h3 className="text-lg font-semibold mb-3">Công việc</h3>

      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border">Tên ca</th>
            <th className="p-2 border">Trạng thái</th>
            <th className="p-2 border">Phân công</th>
            <th className="p-2 border">Xe</th>
          </tr>
        </thead>

        <tbody>
          {tasks.map((t) => (
            <tr key={t.id}>
              <td className="p-2 border">{t.shift_name}</td>
              <td className="p-2 border">{t.status}</td>
              <td className="p-2 border">{t.assigned_to}</td>
              <td className="p-2 border">{t.car || "Không có"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
