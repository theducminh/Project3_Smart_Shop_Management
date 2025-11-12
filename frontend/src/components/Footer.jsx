// frontend/src/components/Footer/Footer.jsx
import React from "react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-2 mt-6">
      <div className="max-w-6xl mx-auto px-3 text-center space-y-0.5">
        <h2 className="text-sm font-semibold text-white">Siêu Thị ABC</h2>
        <p className="text-xs">
          <strong>Địa chỉ:</strong> 123 Nguyễn Văn Cừ, Hoàng Mai, Hà Nội
        </p>
        <p className="text-xs">
          <strong>Website:</strong>{" "}
          <a
            href="https://sieuthiabc.vn"
            className="text-blue-400 hover:underline"
          >
            sieuthiabc.vn
          </a>
        </p>
        <p className="text-xs">
          <strong>Email:</strong>{" "}
          <a
            href="mailto:lienhe@sieuthiabc.vn"
            className="text-blue-400 hover:underline"
          >
            lienhe@sieuthiabc.vn
          </a>
        </p>
        <p className="text-xs">
          <strong>Điện thoại:</strong>{" "}
          <a href="tel:02812345678" className="text-blue-400 hover:underline">
            (028) 1234 5678
          </a>
        </p>
        <p className="text-[10px] text-gray-500 mt-1">
          &copy; 2025 Siêu Thị ABC. Thiết kế bởi{" "}
          <a href="#" className="hover:underline text-blue-400">
            Ducminh
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
