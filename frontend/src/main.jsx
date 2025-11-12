// frontend/src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import AppRouter from "./router/AppRouter";
import "./index.css";
import { BrowserRouter } from "react-router-dom";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  </React.StrictMode>
);


//Là entry point của toàn bộ ứng dụng React.
//Render component gốc (<AppRouter />) vào DOM.
//Đây là nơi “kích hoạt” toàn bộ app.