import { useEffect, useState } from "react";
import apiClient from "../api/apiClient";
import ActionBar from "../components/ActionBar";
import DataTable from "../components/DataTable";
import DashboardStats from "../components/DashboardStats";
import EmployeeForm from "./EmployeeForm";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    employee_id: "",
    name: "",
    sex: "",
    email: "",
    phone: "",
    position: "",
    password: "",
    hire_date: "",
  });

  //  Lấy danh sách nhân viên
  const fetchEmployees = async () => {
    try {
      const res = await apiClient.get("/api/employees");
      setEmployees(res.data.data);
    } catch (err) {
      console.error("Lỗi khi lấy danh sách nhân viên:", err);
      toast.error("Không thể tải danh sách nhân viên ");
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  //  Xóa nhân viên
  const handleDelete = async (emp) => {
    if (confirm(`Bạn có chắc muốn xóa nhân viên "${emp.name}"?`)) {
      try {
        await apiClient.delete(`/api/employees/${emp.employee_id}`);
        toast.success(`Đã xóa nhân viên ${emp.name} `);
        fetchEmployees();
      } catch (err) {
        console.error("Lỗi khi xóa nhân viên:", err);
        toast.error("Xóa nhân viên thất bại ");
      }
    }
  };

  //  Mở form thêm mới
  const handleOpenAdd = () => {
    setEditing(null);
    setFormData({
      employee_id: "",
      name: "",
      sex: "",
      email: "",
      phone: "",
      position: "",
      password: "",
      hire_date: "",
    });
    setShowForm(true);
  };

  //  Mở form sửa
  const handleOpenEdit = (emp) => {
    setEditing(emp);
    setFormData(emp);
    setShowForm(true);
  };

  //  Lưu (thêm hoặc sửa)
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editing) {
        await apiClient.put(`/api/employees/${editing.employee_id}`, formData);
        toast.success("Cập nhật nhân viên thành công ");
      } else {
        await apiClient.post("/api/employees", formData);
        toast.success("Thêm nhân viên thành công ");
      }
      setShowForm(false);
      fetchEmployees();
    } catch (err) {
      console.error("Lỗi khi lưu nhân viên:", err);
      toast.error("Không thể lưu dữ liệu ");
    }
  };

  //  Lọc danh sách nhân viên
  const filtered = employees.filter((e) =>
    e.name?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredWithStt = filtered.map((emp, index) => ({
    ...emp,
    stt: index + 1,
  }));

  //  Thống kê Dashboard
  const stats = [
    { label: "Tổng nhân viên", value: employees.length, color: "bg-blue-500" },
    { label: "Nam", value: employees.filter((e) => e.sex === "Nam").length, color: "bg-green-500" },
    { label: "Nữ", value: employees.filter((e) => e.sex === "Nữ").length, color: "bg-pink-500" },
  ];

  return (
    <div className="relative">
      {/* Dashboard thống kê */}
      <DashboardStats stats={stats} />

      {/* Thanh công cụ */}
      <ActionBar onAdd={handleOpenAdd} onSearch={setSearch} />

      {/* Bảng dữ liệu */}
      <DataTable
        columns={["employee_id", "name", "sex", "email", "phone", "position", "hire_date"]}
        data={filteredWithStt}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
      />

      {/* Form thêm/sửa */}
      {showForm && (
        <EmployeeForm
          show={showForm}
          onClose={() => setShowForm(false)}
          onSubmit={handleSubmit}
          formData={formData}
          setFormData={setFormData}
          editing={editing}
        />
      )}

      {/* Toast thông báo */}
      <ToastContainer position="top-right" autoClose={2500} />
    </div>
  );
}
