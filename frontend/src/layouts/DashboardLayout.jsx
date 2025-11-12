// frontend/src/layouts/DashboardLayout.jsx
import React, {useMemo} from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar/Sidebar";
import Header from "../components/Header/Header";

import Footer from "../components/Footer";

/**
 * DashboardLayout
 * Layout chính của hệ thống quản trị.
 * Gồm: Sidebar (menu bên trái), Header (thanh trên cùng),
 * ActionBar (nút hành động), DashboardStats (thống kê ngắn),
 * và khu vực nội dung động hiển thị qua <Outlet />.
 */

const DashboardLayout = () => {
  const username = localStorage.getItem("loggedInUsername") || "Guest";

  const location = useLocation();

  // map route -> tên hiển thị
  const categoryName = useMemo(() => {
    const map = {
      "/": "Trang chủ",
      "/employees": "Quản lý nhân viên",
      "/products": "Quản lý sản phẩm",
      "/orders": "Quản lý đơn hàng",
      "/nlp": "Mô hình hóa dữ liệu",
      "/customers": "Quản lý khách hàng",
      "/suppliers": "Quản lý nhà cung cấp",
    };
    return map[location.pathname] || "Trang chủ";
  }, [location.pathname]);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar cố định bên trái */}
      <Sidebar />

      {/* Phần nội dung chính */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <Header
          username={username}
          onLogout={() => {
            localStorage.removeItem("loggedInUsername");
            window.location.href = "/login";
          }}
          categoryName={categoryName}
        />

        {/* Nội dung + thống kê + action bar */}
        <main className="flex-1 p-6 flex flex-col overflow-y-auto">
         

          {/* Nội dung các page con */}
          <div className="bg-white rounded-2xl shadow-md mt-4 p-6 flex-1 overflow-y-auto min-h-[60vh]">
            <Outlet />
          </div>
        </main>

        {/* Footer luôn ở dưới, height vừa phải */}
        <Footer className="py-2 px-4 mt-4 text-center" />
      </div>
    </div>
  );
};

export default DashboardLayout;


/*Lưu các layout tổng thể cho ứng dụng — những phần UI không thay đổi giữa các trang.*/ 