import React from "react";

export default function HeaderAction() {
  const actions = [
    { label: "Góp ý", onClick: () => alert("Chuyển đến trang Góp ý") },
    { label: "Hỗ trợ", onClick: () => alert("Chuyển đến trang Hỗ trợ") },
    { label: "Tài khoản", onClick: () => alert("Xem thông tin tài khoản") },
  ];

  return (
    <div className="flex space-x-2">
      {actions.map((action) => (
        <button
          key={action.label}
          onClick={action.onClick}
          className="bg-yellow-400 hover:bg-yellow-500 text-black text-sm font-medium px-3 py-1 rounded-md shadow-sm transition"
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}
