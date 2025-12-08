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
import GroupDetailPage from "../pages/GroupDetailPage";
import GroupsPage from "../pages/GroupsPage";
import CreateGroupPage from "../pages/CreateGroupPage.jsx";



export default function AppRouter() {
  
  const role = localStorage.getItem("role");
  console.log("role: ", role);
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

<Route
  path="employees"
  element={
    role === "admin" ? (
      <EmployeesPage />
    ) : (
      <Navigate to="/" replace />
      
    )
  }
/>

            <Route path="customers" element={<CustomersPage />} />
            <Route path="suppliers" element={<SuppliersPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="nlp" element={<NLPAnalyzerPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="groups" element={<GroupsPage />} />
            <Route path="groups/new" element={<CreateGroupPage />} />
 
            <Route path="groups/:id" element={<GroupDetailPage />}>

</Route>


            {/* Bắt tất cả các route không tồn tại */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        )}
      </Routes>
  );
}
