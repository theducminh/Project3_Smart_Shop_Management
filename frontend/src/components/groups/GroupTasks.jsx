// components/groups/GroupTasks.jsx
import { useEffect, useState } from "react";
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

  return (
    <div className="p-4 bg-white rounded shadow">
      <h3 className="text-xl font-semibold mb-4">Công việc</h3>

      {tasks.length === 0 ? (
        <p className="text-gray-500">Chưa có công việc.</p>
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => (
            <div key={t.id} className="border p-3 rounded">
              <div className="font-bold">{t.title}</div>
              <div className="text-gray-600 text-sm">{t.description}</div>
              <div className="mt-2 text-sm">
                Ca: <span className="font-medium">{t.shiftName}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
