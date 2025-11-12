// frontend/src/components/Header/Header.jsx
import React, { useState, useRef, useEffect } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/solid";

const Header = ({ username, onLogout, categoryName }) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="bg-blue-500 flex justify-between items-center px-6 py-3 shadow-md">
      {/* Tên trang hiện tại */}
      <div className="font-semibold text-lg text-white">{categoryName}</div>

      {/* Khu vực nút bên phải */}
      <div className="flex gap-3 items-center text-white">
        <button className="bg-yellow-400 hover:bg-yellow-500 text-black px-3 py-1 rounded">
          Góp ý
        </button>
        <button className="bg-yellow-400 hover:bg-yellow-500 text-black px-3 py-1 rounded">
          Hỗ trợ
        </button>

        {/* Khu vực user */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-1 hover:opacity-90"
          >
            <span className="font-medium">{username}</span>
            <ChevronDownIcon className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>

          {/* Dropdown menu */}
          {open && (
            <div className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-lg shadow-lg z-50">
              <button
                onClick={() => {
                  setOpen(false);
                  alert("Xem thông tin cá nhân");
                }}
                className="block w-full text-left px-4 py-2 hover:bg-gray-100"
              >
                Xem thông tin
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  alert("Đổi mật khẩu");
                }}
                className="block w-full text-left px-4 py-2 hover:bg-gray-100"
              >
                Đổi mật khẩu
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
                className="block w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100"
              >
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
