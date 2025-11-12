import { useEffect, useState } from "react";
import apiClient from "../api/apiClient";
import DataTable from "../components/DataTable";
import OrderDetailForm from "./OrderDetailForm";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import React from "react";

export default function OrderDetailsPage({ orderId, onClose }) {
  const [orderDetails, setOrderDetails] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // Lấy danh sách chi tiết đơn hàng
  const fetchOrderDetails = async () => {
    try {
      const res = await apiClient.get(`/api/orderdetails/${orderId}`);
      setOrderDetails(res.data);
    } catch (err) {
      console.error("Lỗi khi lấy chi tiết đơn hàng:", err);
      toast.error("Không thể tải chi tiết đơn hàng");
    }
  };

  useEffect(() => {
    if (orderId) fetchOrderDetails();
  }, [orderId]);

  // Thêm hoặc sửa chi tiết
  const handleEdit = (detail) => {
    setEditing(detail);
    setShowForm(true);
  };

  // Xóa chi tiết
  const handleDelete = async (detail) => {
    if (confirm("Bạn có chắc chắn muốn xóa chi tiết này?")) {
      try {
        await apiClient.delete(`/api/orderdetails/${detail.id}`);
        toast.success("Đã xóa chi tiết đơn hàng");
        fetchOrderDetails();
      } catch (err) {
        console.error(err);
        toast.error("Xóa thất bại");
      }
    }
  };

  // Thêm / Cập nhật chi tiết
  const handleFormSubmit = async (data) => {
    try {
      const payload = { ...data, order_id: orderId }; // gắn orderId từ prop
      let res;

      if (editing) {
        // PUT dùng id chi tiết
        res = await apiClient.put(`/api/orderdetails/${editing.order_id}/${editing.product_id}`, payload);
        if (res.status === 200 || res.status === 201)
          toast.success(res.data.message || "Cập nhật chi tiết thành công");
      } else {
        res = await apiClient.post("/api/orderdetails", payload);
        if (res.status === 201)
          toast.success(res.data.message || "Thêm chi tiết thành công");
      }

      setShowForm(false);
      setEditing(null);
      fetchOrderDetails();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Lưu thất bại");
    }
  };

  const columns = ["order_id", "product_id", "quantity", "price"];
  const dataWithStt = orderDetails.map((d, idx) => ({ ...d, stt: idx + 1 }));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl p-6 relative">
        <h2 className="text-2xl font-bold mb-4">Chi tiết đơn hàng: {orderId}</h2>

        <button
          className="mb-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          onClick={() => setShowForm(true)}
        >
          Thêm sản phẩm
        </button>

        <DataTable
          columns={columns}
          data={dataWithStt}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        <div className="mt-4 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
          >
            Đóng
          </button>
        </div>

        {showForm && (
          <OrderDetailForm
            show={showForm}
            editing={editing}
            onClose={() => { setShowForm(false); setEditing(null); }}
            onSubmit={handleFormSubmit}
          />
        )}
      </div>
      <ToastContainer position="top-right" autoClose={2500} />
    </div>
  );
}
