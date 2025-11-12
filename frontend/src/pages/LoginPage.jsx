// frontend/src/pages/LoginPage.jsx
import React, { useState } from "react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    if (username === "admin" && password === "123456") {
      localStorage.setItem("loggedInUsername", username);
      window.location.href = "/";
    } else {
      alert("Tên đăng nhập hoặc mật khẩu không đúng!");
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <form
        onSubmit={handleLogin}
        className="bg-white p-8 rounded-xl shadow-lg w-96"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-700">
          Đăng Nhập
        </h2>
        <label className="block text-sm font-medium text-gray-600 mb-1">
          Tên đăng nhập
        </label>
        <input
          type="text"
          className="w-full border rounded-lg p-2 mb-4 focus:ring-2 focus:ring-blue-400"
          placeholder="Nhập tên đăng nhập"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <label className="block text-sm font-medium text-gray-600 mb-1">
          Mật khẩu
        </label>
        <input
          type="password"
          className="w-full border rounded-lg p-2 mb-6 focus:ring-2 focus:ring-blue-400"
          placeholder="Nhập mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600"
        >
          Đăng Nhập
        </button>
      </form>
    </div>
  );
}
