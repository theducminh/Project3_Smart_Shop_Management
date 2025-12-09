// frontend/src/pages/GroupsPage.jsx
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import apiClient from "../api/apiClient";
import { PlusCircleIcon } from "@heroicons/react/24/solid";

export default function GroupsPage() {
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  console.log("token: ", token);

  const fetchGroups = useCallback(async () => {
    try {
      const res = await apiClient.get("/api/groups", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setGroups(res.data?.data || []);
    } catch (e) {
      toast.error("Không thể tải danh sách nhóm");
    }
  }, [token]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const filtered = groups.filter((g) =>
    g.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-full bg-gray-100 rounded-xl overflow-hidden">
      {/* SIDEBAR */}
      <div className="w-72 bg-white flex flex-col border-r shadow-sm">

        {/* SEARCH */}
        <div className="p-3 border-b">
          <input
            type="text"
            placeholder="Tìm nhóm..."
            className="w-full p-2 border rounded"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* DANH SÁCH NHÓM */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 && (
            <div className="p-4 text-gray-500 text-sm">
              Không có nhóm nào phù hợp
            </div>
          )}

          {filtered.map((g) => (
            <div
              key={g.id}
              onClick={() => navigate(`/groups/${g.id}`)}
              className="cursor-pointer px-4 py-3 border-b hover:bg-gray-100"
            >
              <div className="font-semibold">{g.name}</div>
              <div className="text-sm text-gray-500">
                Vai trò:{" "}
                {g.role === "owner"
                  ? "Trưởng nhóm"
                  : g.role === "manager"
                  ? "Quản lý"
                  : "Thành viên"}
              </div>
            </div>
          ))}
        </div>

        {/* Tạo nhóm */}
        <div className="p-4 border-t">
          <button
            onClick={() => navigate("/groups/new")}
            className="w-full bg-blue-600 text-white py-2 rounded-lg flex items-center justify-center gap-2"
          >
            <PlusCircleIcon className="w-5 h-5" />
            Tạo nhóm mới
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center text-gray-400">
        Chọn một nhóm để xem chi tiết
      </div>
    </div>
  );
}
