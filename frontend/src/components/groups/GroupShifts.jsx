import { useState, useEffect } from "react";
import apiClient from "../../api/apiClient";
import { toast } from "react-toastify";

export default function GroupShifts({ groupId }) {
  const [shifts, setShifts] = useState([]);
  const [editingShift, setEditingShift] = useState(null);
  const [newShiftData, setNewShiftData] = useState({
    name: "",
    start_time: "",
    end_time: "",
  });
  const [memberInput, setMemberInput] = useState(""); // thêm member
  const token = localStorage.getItem("token");

  const fetchShifts = async () => {
    try {
      const res = await apiClient.get(`/api/groups/${groupId}/shifts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setShifts(res.data?.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Không tải được danh sách ca");
    }
  };

  const createShift = async (shiftData) => {
    try {
      await apiClient.post(`/api/groups/${groupId}/shifts`, shiftData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchShifts();
      toast.success("Tạo ca thành công");
      setNewShiftData({ name: "", start_time: "", end_time: "" });
    } catch (err) {
      console.error(err);
      toast.error("Tạo ca thất bại");
    }
  };

  const updateShift = async (shiftId, shiftData) => {
    try {
      await apiClient.patch(
        `/api/groups/${groupId}/shifts/${shiftId}`,
        shiftData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchShifts();
      toast.success("Cập nhật ca thành công");
      setEditingShift(null);
    } catch (err) {
      console.error(err);
      toast.error("Cập nhật ca thất bại");
    }
  };

  const deleteShift = async (shiftId) => {
    try {
      await apiClient.delete(`/api/groups/${groupId}/shifts/${shiftId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchShifts();
      toast.success("Xóa ca thành công");
    } catch (err) {
      console.error(err);
      toast.error("Xóa ca thất bại");
    }
  };

  const addMember = async (shiftId) => {
    if (!memberInput.trim()) return;
    try {
      await apiClient.post(
        `/api/groups/${groupId}/shifts/${shiftId}/members`,
        { usernameOrFullname: memberInput },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchShifts();
      setMemberInput("");
      toast.success("Thêm thành viên thành công");
    } catch (err) {
      console.error(err);
      toast.error("Thêm thành viên thất bại");
    }
  };

  const removeMember = async (shiftId, userId) => {
    try {
      await apiClient.delete(
        `/api/groups/${groupId}/shifts/${shiftId}/members/${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchShifts();
      toast.success("Xóa thành viên thành công");
    } catch (err) {
      console.error(err);
      toast.error("Xóa thành viên thất bại");
    }
  };

  useEffect(() => {
    if (groupId) fetchShifts();
  }, [groupId]);

  return (
    <div className="p-4 bg-white rounded shadow">
      <h3 className="text-lg font-semibold mb-3">Danh sách ca</h3>

      {/* Form thêm ca */}
      <div className="mb-4 p-2 border rounded">
        <input
          type="text"
          placeholder="Tên ca"
          className="border p-1 mr-2"
          value={newShiftData.name}
          onChange={(e) =>
            setNewShiftData((prev) => ({ ...prev, name: e.target.value }))
          }
        />
        <input
          type="datetime-local"
          className="border p-1 mr-2"
          value={newShiftData.start_time}
          onChange={(e) =>
            setNewShiftData((prev) => ({ ...prev, start_time: e.target.value }))
          }
        />
        <input
          type="datetime-local"
          className="border p-1 mr-2"
          value={newShiftData.end_time}
          onChange={(e) =>
            setNewShiftData((prev) => ({ ...prev, end_time: e.target.value }))
          }
        />
        <button
          className="px-3 py-1 bg-blue-600 text-white rounded"
          onClick={() => createShift(newShiftData)}
        >
          Thêm ca
        </button>
      </div>

      {shifts.length === 0 ? (
        <p>Không có ca nào.</p>
      ) : (
        <table className="w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border">Tên ca</th>
              <th className="p-2 border">Bắt đầu</th>
              <th className="p-2 border">Kết thúc</th>
              <th className="p-2 border">Thành viên</th>
              <th className="p-2 border">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {shifts.map((s) => (
              <tr key={s.id}>
                <td>
                  {editingShift?.id === s.id ? (
                    <input
                      type="text"
                      value={editingShift.name}
                      onChange={(e) =>
                        setEditingShift((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                    />
                  ) : (
                    s.name
                  )}
                </td>
                <td>
                  {editingShift?.id === s.id ? (
                    <input
                      type="datetime-local"
                      value={editingShift.start_time}
                      onChange={(e) =>
                        setEditingShift((prev) => ({
                          ...prev,
                          start_time: e.target.value,
                        }))
                      }
                    />
                  ) : (
                    new Date(s.start_time).toLocaleString()
                  )}
                </td>
                <td>
                  {editingShift?.id === s.id ? (
                    <input
                      type="datetime-local"
                      value={editingShift.end_time}
                      onChange={(e) =>
                        setEditingShift((prev) => ({
                          ...prev,
                          end_time: e.target.value,
                        }))
                      }
                    />
                  ) : (
                    new Date(s.end_time).toLocaleString()
                  )}
                </td>
                <td>
                  {s.members?.length
                    ? s.members.map((m) => (
                        <div key={m.user_id} className="flex items-center">
                          <span>{m.user?.fullname || m.user_id}</span>
                          <button
                            className="text-red-600 ml-2"
                            onClick={() => removeMember(s.id, m.user_id)}
                          >
                            Xóa
                          </button>
                        </div>
                      ))
                    : "Chưa có"}
                  {/* Form thêm member */}
                  <div className="mt-1 flex">
                    <input
                      type="text"
                      placeholder="Tên hoặc username"
                      className="border p-1 mr-1"
                      value={memberInput}
                      onChange={(e) => setMemberInput(e.target.value)}
                    />
                    <button
                      className="px-2 py-1 bg-green-600 text-white rounded"
                      onClick={() => addMember(s.id)}
                    >
                      Thêm
                    </button>
                  </div>
                </td>
                <td>
                  {editingShift?.id === s.id ? (
                    <>
                      <button
                        className="text-green-600 mr-2"
                        onClick={() =>
                          updateShift(s.id, {
                            name: editingShift.name,
                            start_time: editingShift.start_time,
                            end_time: editingShift.end_time,
                          })
                        }
                      >
                        Lưu
                      </button>
                      <button
                        className="text-gray-600"
                        onClick={() => setEditingShift(null)}
                      >
                        Hủy
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="text-blue-600 mr-2"
                        onClick={() => setEditingShift(s)}
                      >
                        Sửa
                      </button>
                      <button
                        className="text-red-600"
                        onClick={() => deleteShift(s.id)}
                      >
                        Xóa
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
