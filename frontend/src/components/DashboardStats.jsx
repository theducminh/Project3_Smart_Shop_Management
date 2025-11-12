// frontend/src/components/DashboardStats.jsx
import React from "react";

export default function DashboardStats({ stats = [] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
      {stats.map((item, index) => (
        <div
          key={index}
          className={`rounded-xl text-white shadow-md p-4 flex flex-col justify-between ${item.color || "bg-gray-500"}`}
        >
          <span className="text-sm opacity-90">{item.label}</span>
          <span className="text-2xl font-bold mt-2">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

