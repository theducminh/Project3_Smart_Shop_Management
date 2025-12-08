// components/groups/GroupMembers.jsx
import { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";
import { toast } from "react-toastify";

export default function GroupMembers({ groupId }) {
  const [members, setMembers] = useState([]);

  const fetchMembers = async () => {
    try {
      const res = await apiClient.get(`/api/groups/${groupId}/members`);
      setMembers(res.data?.data || []);
    } catch {
      toast.error("Không tải được danh sách thành viên");
    }
  };

  useEffect(() => {
    if (groupId) fetchMembers();
  }, [groupId]);

  if (!members.length) return <p>Không có thành viên.</p>;

  return (
    <div className="p-4 bg-white rounded shadow">
      <h3 className="text-lg font-semibold mb-3">Thành viên</h3>

      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border">User ID</th>
            <th className="p-2 border">Họ tên</th>
            <th className="p-2 border">Email</th>
          </tr>
        </thead>

        <tbody>
          {members.map((m) => (
            <tr key={m.user_id}>
              <td className="p-2 border">{m.user_id}</td>
              <td className="p-2 border">{m.fullname}</td>
              <td className="p-2 border">{m.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
