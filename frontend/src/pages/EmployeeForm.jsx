// frontend/src/pages/EmployeeForm.jsx
import React from "react";

export default function EmployeeForm({ show, onClose, onSubmit, formData, setFormData, editing }) {
  if (!show) return null;

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative">
        <h2 className="text-xl font-semibold mb-4">
          {editing ? "Sửa Nhân Viên" : "Thêm Nhân Viên"}
        </h2>

        <form className="space-y-4" onSubmit={onSubmit}>
          {[
            "employee_id",
            "name",
            "sex",
            "email",
            "phone",
            "position",
            "hire_date",
          ].map((field) => (
            <div key={field}>
              <label
                htmlFor={field}
                className="block text-sm font-medium text-gray-700 capitalize"
              >
                {field.replace("_", " ")}
              </label>
              <input
                type={
                  field === "password"
                    ? "password"
                    : field === "hire_date"
                    ? "date"
                    : "text"
                }
                id={field}
                value={formData[field] || ""}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
          ))}

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Lưu
            </button>
          </div>
        </form>

        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
