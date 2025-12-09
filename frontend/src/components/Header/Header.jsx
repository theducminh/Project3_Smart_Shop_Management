import React, { useState, useRef, useEffect } from "react";
import { ChevronDownIcon, BellIcon } from "@heroicons/react/24/solid";
import apiClient from "../../api/apiClient";
import { toast } from "react-toastify";

const Header = ({ username, onLogout, categoryName, onGetInfo, onChangePassword, socket }) => {
  const [open, setOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const dropdownRef = useRef(null);
  const notiRef = useRef(null);

  // Click outside để đóng popup
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(e.target) &&
        notiRef.current && !notiRef.current.contains(e.target)
      ) {
        setOpen(false);
        setNotiOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

 useEffect(() => {
  const fetchNotifications = async () => {
    try {
      const res = await apiClient.get("/api/notifications");
      setNotifications(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };
  fetchNotifications();

  if (!socket) return;

  socket.on("post:new", async (post) => {
    const newNotification = {
      title: "Bài viết mới",
      message: `📝 Bài viết mới: ${post.title}`,
      type: "post_new",
    };
    setNotifications((prev) => [newNotification, ...prev]);
    await apiClient.post("/api/notifications", newNotification);
  });

  socket.on("post:liked", async (data) => {
    const newNotification = {
      title: "Bài viết được thích",
      message: `❤️ Bài "${data.title}" vừa được thích bởi ${data.username}!`,
      type: "post_like",
    };
    setNotifications((prev) => [newNotification, ...prev]);
    await apiClient.post("/api/notifications", newNotification);
  });

  return () => {
    socket.off("post:new");
    socket.off("post:liked");
  };
}, [socket]);


  return (
    <div className="bg-blue-500 flex justify-between items-center px-6 py-3 shadow-md">
      <div className="font-semibold text-lg text-white">{categoryName}</div>

      <div className="flex gap-5 items-center text-white">
        {/* ICON THÔNG BÁO */}
        <div className="relative" ref={notiRef}>
          <button
            onClick={() => setNotiOpen(!notiOpen)}
            className="relative hover:opacity-80"
          >
            <BellIcon className="w-7 h-7 text-white" />
            {notifications.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
                {notifications.length}
              </span>
            )}
          </button>

          {notiOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white text-gray-800 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
              <div className="p-3 font-semibold border-b">Thông báo</div>
              {notifications.length === 0 ? (
                <p className="p-3 text-gray-500 text-sm">Không có thông báo.</p>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className="p-3 border-b hover:bg-gray-100 text-sm">
                    {n.message}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* MENU USER */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-1 hover:opacity-90"
          >
            <span className="font-medium">{username}</span>
            <ChevronDownIcon className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-lg shadow-lg z-50">
              <button onClick={onGetInfo} className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                Xem thông tin
              </button>
              <button onClick={onChangePassword} className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                Đổi mật khẩu
              </button>
              <button onClick={onLogout} className="block w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100">
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
