// frontend/src/pages/GroupDetailPage.jsx
import { useEffect, useState, Fragment } from "react";
import { useParams, useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { toast } from "react-toastify";

import { Tab } from "@headlessui/react";
import { Menu, Transition } from "@headlessui/react";
import { EllipsisVerticalIcon } from "@heroicons/react/24/outline";

import GroupShifts from "../components/groups/GroupShifts";
import GroupTasks from "../components/groups/GroupTasks";
import GroupMembers from "../components/groups/GroupMembers";
import GroupSettings from "../components/groups/GroupSettings";

export default function GroupDetailPage() {
  const { id: groupId } = useParams();
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchGroup = async () => {
    try {
      const res = await apiClient.get(`/api/groups/${groupId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setGroup(res.data.data);
    } catch {
      toast.error("Không thể tải thông tin nhóm");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroup();
  }, [groupId]);

  if (loading) return <div className="p-10">Đang tải...</div>;

  if (!group)
    return <div className="p-10 text-gray-500">Không tìm thấy nhóm</div>;

  return (
    <div className="flex flex-col h-full bg-gray-50">

      {/* HEADER */}
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{group.name}</h1>
          <p className="text-gray-500 text-sm">{group.description}</p>
        </div>

        {/* MENU */}
        <Menu as="div" className="relative inline-block text-left">
          <Menu.Button className="p-2 rounded-full hover:bg-gray-100">
            <EllipsisVerticalIcon className="w-6 h-6 text-gray-600" />
          </Menu.Button>

          <Transition
            as={Fragment}
            enter="transition duration-100"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="transition duration-75"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <Menu.Items className="absolute right-0 mt-2 w-48 rounded-md bg-white shadow-lg ring-1 ring-black/5 focus:outline-none">
              <div className="py-1">
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() => navigate(`/groups/${groupId}/edit`)}
                      className={`${active ? "bg-gray-100" : ""} px-4 py-2 text-left w-full text-sm`}
                    >
                      ✏️ Chỉnh sửa nhóm
                    </button>
                  )}
                </Menu.Item>

                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={async () => {
                        if (!confirm("Bạn chắc chắn muốn xoá nhóm này?")) return;

                        await apiClient.delete(`/api/groups/${groupId}`, {
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        toast.success("Đã xoá nhóm");
                        navigate("/groups");
                      }}
                      className={`${active ? "bg-red-50 text-red-600" : "text-red-600"} px-4 py-2 text-left w-full text-sm`}
                    >
                      🗑 Xoá nhóm
                    </button>
                  )}
                </Menu.Item>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>
      </div>

      {/* TABS */}
      <div className="flex-1 px-6 pt-4">
        <Tab.Group>
          <Tab.List className="flex space-x-6 border-b">
            {["Ca làm việc", "Công việc", "Thành viên", "Cài đặt"].map((label) => (
              <Tab
                key={label}
                className={({ selected }) =>
                  `pb-3 px-2 border-b-2 text-sm font-medium ${
                    selected
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-600 hover:text-black"
                  }`
                }
              >
                {label}
              </Tab>
            ))}
          </Tab.List>

          <Tab.Panels className="mt-6">
            <Tab.Panel>
              <GroupShifts groupId={groupId} />
            </Tab.Panel>

            <Tab.Panel>
              <GroupTasks groupId={groupId} />
            </Tab.Panel>

            <Tab.Panel>
              <GroupMembers groupId={groupId} />
            </Tab.Panel>

            <Tab.Panel>
              <GroupSettings groupId={groupId} />
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  );
}
