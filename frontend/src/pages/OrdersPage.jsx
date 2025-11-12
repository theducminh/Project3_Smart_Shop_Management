import { useEffect, useState } from "react";
import apiClient from "../api/apiClient";
import ActionBar from "../components/ActionBar";
import DataTable from "../components/DataTable";
import DashboardStats from "../components/DashboardStats";
import OrderForm from "./OrderForm";
import OrderDetailsPage from "./OrderDetailsPage"; 
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    order_id: "",
    customer_id: "",
    order_date: "",
    status: "",
    total_price: "",
  });

  // Lấy danh sách đơn hàng
  const fetchOrders = async () => {
    try {
      const res = await apiClient.get("/api/orders");
      setOrders(res.data.data);
    } catch (err) {
      console.error("Lỗi khi lấy danh sách đơn hàng:", err);
      toast.error("Không thể tải danh sách đơn hàng");
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Xóa đơn hàng
  const handleDelete = async (order) => {
    if (confirm(`Bạn có chắc muốn xóa đơn hàng "${order.order_id}"?`)) {
      try {
        await apiClient.delete(`/api/orders/${order.order_id}`);
        toast.success(`Đã xóa đơn hàng ${order.order_id}`);
        fetchOrders();
      } catch (err) {
        console.error("Lỗi khi xóa đơn hàng:", err);
        toast.error("Xóa đơn hàng thất bại");
      }
    }
  };

  // Mở form thêm
  const handleOpenAdd = () => {
    setEditing(null);
    setFormData({
      order_id: "",
      customer_id: "",
      order_date: "",
      status: "",
      total_price: "",
    });
    setShowForm(true);
  };

  // Mở form sửa
  const handleOpenEdit = (order) => {
    setEditing(order);
    setFormData(order);
    setShowForm(true);
  };

  // Lưu (thêm hoặc sửa)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await apiClient.put(`/api/orders/${editing.order_id}`, formData);
        toast.success("Cập nhật đơn hàng thành công");
      } else {
        await apiClient.post("/api/orders", formData);
        toast.success("Thêm đơn hàng thành công");
      }
      setShowForm(false);
      fetchOrders();
    } catch (err) {
      console.error("Lỗi khi lưu đơn hàng:", err);
      toast.error("Không thể lưu đơn hàng");
    }
  };

  // Lọc đơn hàng theo ID
  const filtered = orders.filter((o) =>
    o.order_id?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredWithStt = filtered.map((o, index) => ({ ...o, stt: index + 1 }));

  // Thống kê dashboard
  const stats = [
    { label: "Tổng đơn hàng", value: orders.length, color: "bg-blue-500" },
    { label: "Hoàn thành", value: orders.filter((o) => o.status === "Completed").length, color: "bg-green-500" },
    { label: "Đang chờ", value: orders.filter((o) => o.status === "Pending").length, color: "bg-yellow-500" },
    { label: "Đã hủy", value: orders.filter((o) => o.status === "Cancelled").length, color: "bg-red-500" },
  ];

  return (
    <div className="relative">
      <DashboardStats stats={stats} />
      <ActionBar onAdd={handleOpenAdd} onSearch={setSearch} />

      <DataTable
        columns={["order_id", "customer_id", "order_date", "status", "total_price"]}
        data={filteredWithStt}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
        onDetail={(order) => setSelectedOrderId(order.order_id)}
      />

      {showForm && (
        <OrderForm
          show={showForm}
          onClose={() => setShowForm(false)}
          onSubmit={handleSubmit}
          formData={formData}
          setFormData={setFormData}
          editing={editing}
        />
      )}

      {selectedOrderId && (
        <OrderDetailsPage
          orderId={selectedOrderId}
          onClose={() => {
            setSelectedOrderId(null);
            fetchOrders();
          }}
        />
      )}

      <ToastContainer position="top-right" autoClose={2500} />
    </div>
  );
}
