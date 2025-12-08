// frontend/src/components/Sidebar/Sidebar.jsx
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const menuItems = [
    { name: "Trang chủ", path: "/" },
    { name: "Nhân viên", path: "/employees" },
    { name: "Khách hàng", path: "/customers" },
    { name: "Nhà cung cấp", path: "/suppliers" },
    { name: "Sản phẩm", path: "/products" },
    { name: "Đơn hàng", path: "/orders" },
   
    { name: "Nhóm", path: "/groups" },
    { name: "Phân tích NLP", path: "/nlp" },

  ];

  const footerItems = [
    { name: "Lịch sử giao dịch", onClick: () => alert("Mở lịch sử giao dịch") },
    { name: "Thao tác", onClick: () => alert("Mở thao tác") },
  ];

  return (
    <aside className="w-56 bg-gray-800 text-white min-h-screen flex flex-col">
      {/* Header sidebar */}
      <div className="px-4 py-4 text-lg font-bold border-b border-gray-700">
        Dashboard
      </div>

      {/* Menu */}
      <nav className="flex-1 flex flex-col px-3 py-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `p-2 rounded transition-colors duration-200 ${
                isActive ? "bg-gray-700" : "hover:bg-gray-700"
              }`
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Footer / action buttons */}
      <div className="px-3 py-4 border-t border-gray-700 flex flex-col space-y-2">
        {footerItems.map((item, idx) => (
          <button
            key={idx}
            onClick={item.onClick}
            className="w-full text-left p-2 rounded hover:bg-gray-700 transition-colors"
          >
            {item.name}
          </button>
        ))}
      </div>
    </aside>
  );
}

