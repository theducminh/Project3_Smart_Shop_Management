// frontend/src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import EmployeesPage from "./pages/EmployeesPage";
import ProductsPage from "./pages/ProductsPage";
import CustomersPage from "./pages/CustomersPage";
import OrdersPage from "./pages/OrdersPage";
import NLPAnalyzerPage from "./pages/NLPAnalyzerPage";
import SuppliersPage from "./pages/SuppliersPage";
import ProfilePage from "./pages/ProfilePage";
import GroupPage from "./pages/GroupPage";
import GroupDetailPage from "./pages/GroupDetailPage";
import CreateGroupPage from "./pages/CreateGroupPage.jsx";


// Middleware route bảo vệ trang
const ProtectedRoute = ({ children }) => {
  const loggedIn = localStorage.getItem("loggedInUsername");
  return loggedIn ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <Routes>
      {/* Login không cần layout */}
      <Route path="/login" element={<LoginPage />} />

      {/* Dashboard layout chứa tất cả page con */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomePage />} />
        <Route path="employees" element={<EmployeesPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="suppliers" element={<SuppliersPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="nlp" element={<NLPAnalyzerPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="groups" element={<GroupPage />} />
        <Route path="groups/new" element={<CreateGroupPage />} />
        <Route path="groups/:groupId" element={<GroupDetailPage />}>
  
          <Route path=":tabId" element={<GroupDetailPage />} />
        </Route>
      </Route>

      {/* Route mặc định */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
