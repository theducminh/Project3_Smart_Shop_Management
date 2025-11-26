// frontend/src/router/AppRouter.jsx

import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import LoginPage from "../pages/LoginPage";
import HomePage from "../pages/HomePage";
import EmployeesPage from "../pages/EmployeesPage";
import ProductsPage from "../pages/ProductsPage";
import OrdersPage from "../pages/OrdersPage";
import CustomersPage from "../pages/CustomersPage";
import NLPAnalyzerPage from "../pages/NLPAnalyzerPage";
import SuppliersPage from "../pages/SuppliersPage";
import ProfilePage from "../pages/ProfilePage";

export default function AppRouter() {
  const loggedIn = localStorage.getItem("loggedInUsername");
  const isAuthenticated = !!loggedIn;

  return (
      <Routes>
        {/* Route đăng nhập */}
        <Route path="/login" element={<LoginPage />} />

        {/* Nếu chưa đăng nhập -> redirect về login */}
        {!isAuthenticated ? (
          <Route path="*" element={<Navigate to="/login" replace />} />
        ) : (
          // Khi đã đăng nhập -> dùng layout Dashboard
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<HomePage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="suppliers" element={<SuppliersPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="nlp" element={<NLPAnalyzerPage />} />
            <Route path="profile" element={<ProfilePage />} />

            {/* Bắt tất cả các route không tồn tại */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        )}
      </Routes>
  );
}
