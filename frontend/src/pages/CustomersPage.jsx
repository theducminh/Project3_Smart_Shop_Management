import { useEffect, useState } from "react";
import apiClient from "../api/apiClient";
import ActionBar from "../components/ActionBar";
import DataTable from "../components/DataTable";
import DashboardStats from "../components/DashboardStats";
import CustomerForm from "./CustomerForm";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    customer_id: "",
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  //  Lấy danh sách khách hàng
  const fetchCustomers = async () => {
    try {
      const res = await apiClient.get("/api/customers");
      setCustomers(res.data.data);
    } catch (err) {
      console.error("Lỗi khi lấy danh sách khách hàng:", err);
      toast.error("Không thể tải danh sách khách hàng");
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  //  Xóa khách hàng
  const handleDelete = async (customer) => {
    if (confirm(`Bạn có chắc muốn xóa khách hàng "${customer.name}"?`)) {
      try {
        await apiClient.delete(`/api/customers/${customer.customer_id}`);
        toast.success(`Đã xóa khách hàng ${customer.name}`);
        fetchCustomers();
      } catch (err) {
        console.error("Lỗi khi xóa khách hàng:", err);
        toast.error("Xóa khách hàng thất bại");
      }
    }
  };

  //  Mở form thêm mới
  const handleOpenAdd = () => {
    setEditing(null);
    setFormData({
      customer_id: "",
      name: "",
      email: "",
      phone: "",
      address: "",
    });
    setShowForm(true);
  };

  //  Mở form sửa
  const handleOpenEdit = (customer) => {
    setEditing(customer);
    setFormData(customer);
    setShowForm(true);
  };

  //  Lưu (thêm hoặc sửa)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await apiClient.put(`/api/customers/${editing.customer_id}`, formData);
        toast.success("Cập nhật khách hàng thành công");
      } else {
        await apiClient.post("/api/customers", formData);
        toast.success("Thêm khách hàng thành công");
      }
      setShowForm(false);
      fetchCustomers();
    } catch (err) {
      console.error("Lỗi khi lưu khách hàng:", err);
      toast.error("Không thể lưu dữ liệu");
    }
  };

  //  Lọc danh sách khách hàng theo tên
  const filtered = customers.filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredWithStt = filtered.map((c, index) => ({
    ...c,
    stt: index + 1,
  }));

  //  Dashboard thống kê
  const stats = [
    { label: "Tổng khách hàng", value: customers.length, color: "bg-blue-500" },
    { label: "Số tỉnh thành ", value: new Set(customers.map(c => c.address.split(', ').pop())).size, color: "bg-green-500" },
  ];

  return (
    <div className="relative">
      <DashboardStats stats={stats} />

      <ActionBar onAdd={handleOpenAdd} onSearch={setSearch} />

      <DataTable
        columns={["customer_id", "name", "email", "phone", "address"]}
        data={filteredWithStt}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
      />

      {showForm && (
        <CustomerForm
          show={showForm}
          onClose={() => setShowForm(false)}
          onSubmit={handleSubmit}
          formData={formData}
          setFormData={setFormData}
          editing={editing}
        />
      )}

      <ToastContainer position="top-right" autoClose={2500} />
    </div>
  );
}
