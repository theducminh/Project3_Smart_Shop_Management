import { useEffect, useState } from "react";
import apiClient from "../api/apiClient";
import ActionBar from "../components/ActionBar";
import DataTable from "../components/DataTable";
import DashboardStats from "../components/DashboardStats";
import SupplierForm from "./SupplierForm";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    supplier_id: "",
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  // 🔹 Lấy danh sách nhà cung cấp
  const fetchSuppliers = async () => {
    try {
      const res = await apiClient.get("/api/suppliers");
      setSuppliers(res.data.data);
    } catch (err) {
      console.error("Lỗi khi lấy danh sách nhà cung cấp:", err);
      toast.error("Không thể tải danh sách nhà cung cấp");
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  // 🔹 Xóa nhà cung cấp
  const handleDelete = async (supplier) => {
    if (confirm(`Bạn có chắc muốn xóa nhà cung cấp "${supplier.name}"?`)) {
      try {
        await apiClient.delete(`/api/suppliers/${supplier.supplier_id}`);
        toast.success(`Đã xóa nhà cung cấp ${supplier.name}`);
        fetchSuppliers();
      } catch (err) {
        console.error("Lỗi khi xóa nhà cung cấp:", err);
        toast.error("Xóa nhà cung cấp thất bại");
      }
    }
  };

  // 🔹 Mở form thêm mới
  const handleOpenAdd = () => {
    setEditing(null);
    setFormData({
      supplier_id: "",
      name: "",
      email: "",
      phone: "",
      address: "",
    });
    setShowForm(true);
  };

  // 🔹 Mở form sửa
  const handleOpenEdit = (supplier) => {
    setEditing(supplier);
    setFormData(supplier);
    setShowForm(true);
  };

  // 🔹 Lưu (thêm hoặc sửa)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await apiClient.put(`/api/suppliers/${editing.supplier_id}`, formData);
        toast.success("Cập nhật nhà cung cấp thành công");
      } else {
        await apiClient.post("/api/suppliers", formData);
        toast.success("Thêm nhà cung cấp thành công");
      }
      setShowForm(false);
      fetchSuppliers();
    } catch (err) {
      console.error("Lỗi khi lưu nhà cung cấp:", err);
      toast.error("Không thể lưu dữ liệu");
    }
  };

  // 🔹 Lọc danh sách theo tên
  const filtered = suppliers.filter((s) =>
    s.name?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredWithStt = filtered.map((s, index) => ({
    ...s,
    stt: index + 1,
  }));

  // 🔹 Dashboard thống kê
  const stats = [
    { label: "Tổng nhà cung cấp", value: suppliers.length, color: "bg-blue-500" },
  ];

  return (
    <div className="relative">
      <DashboardStats stats={stats} />

      <ActionBar onAdd={handleOpenAdd} onSearch={setSearch} />

      <DataTable
        columns={["supplier_id", "name", "email", "phone", "address"]}
        data={filteredWithStt}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
      />

      {showForm && (
        <SupplierForm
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
