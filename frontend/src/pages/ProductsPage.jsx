import { useEffect, useState } from "react";
import apiClient from "../api/apiClient";
import ActionBar from "../components/ActionBar";
import DataTable from "../components/DataTable";
import DashboardStats from "../components/DashboardStats";
import ProductForm from "./ProductForm";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    product_id: "",
    name: "",
    description: "",
    price: "",
    quantity: "",
    supplier_id: "",
  });

  // Lấy danh sách sản phẩm
  const fetchProducts = async () => {
    try {
      const res = await apiClient.get("/api/products");
      setProducts(res.data.data);
    } catch (err) {
      console.error("Lỗi khi lấy danh sách sản phẩm:", err);
      toast.error("Không thể tải danh sách sản phẩm");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Xóa sản phẩm
  const handleDelete = async (product) => {
    if (confirm(`Bạn có chắc muốn xóa sản phẩm "${product.name}"?`)) {
      try {
        await apiClient.delete(`/api/products/${product.product_id}`);
        toast.success(`Đã xóa sản phẩm ${product.name}`);
        fetchProducts();
      } catch (err) {
        console.error("Lỗi khi xóa sản phẩm:", err);
        toast.error("Xóa sản phẩm thất bại");
      }
    }
  };

  // Mở form thêm
  const handleOpenAdd = () => {
    setEditing(null);
    setFormData({
      product_id: "",
      name: "",
      description: "",
      price: "",
      quantity: "",
      supplier_id: "",
    });
    setShowForm(true);
  };

  // Mở form sửa
  const handleOpenEdit = (product) => {
    setEditing(product);
    setFormData(product);
    setShowForm(true);
  };

  // Lưu (thêm hoặc sửa)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await apiClient.put(`/api/products/${editing.product_id}`, formData);
        toast.success("Cập nhật sản phẩm thành công");
      } else {
        await apiClient.post("/api/products", formData);
        toast.success("Thêm sản phẩm thành công");
      }
      setShowForm(false);
      fetchProducts();
    } catch (err) {
      console.error("Lỗi khi lưu sản phẩm:", err);
      toast.error("Không thể lưu sản phẩm");
    }
  };

  // Lọc sản phẩm
  const filtered = products.filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredWithStt = filtered.map((p, index) => ({ ...p, stt: index + 1 }));

  // Thống kê dashboard
  const stats = [
    { label: "Tổng sản phẩm", value: products.length, color: "bg-blue-500" },
    { label: "Tổng số lượng", value: products.reduce((sum, p) => sum + Number(p.quantity || 0), 0), color: "bg-green-500" },
    { label: "Số lượng hàng hết", value: products.filter(p => Number(p.quantity) === 0).length, color: "bg-red-500" },
  ];

  return (
    <div className="relative">
      <DashboardStats stats={stats} />
      <ActionBar onAdd={handleOpenAdd} onSearch={setSearch} />

      <DataTable
        columns={["product_id", "name", "description", "price", "quantity", "supplier_id"]}
        data={filteredWithStt}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
      />

      {showForm && (
        <ProductForm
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
