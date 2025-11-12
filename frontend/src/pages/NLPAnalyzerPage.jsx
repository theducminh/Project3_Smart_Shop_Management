import { useState, useEffect } from "react";
import apiClient from "../api/apiClient";
import { ToastContainer, toast } from "react-toastify";
import Chart from "chart.js/auto";

export default function DataVisualizationPage() {
  const [question, setQuestion] = useState("");
  const [chartData, setChartData] = useState({ labels: [], data: [], chartType: 'bar', label: '' });

  const analyzeQuery = async () => {
    if (!question) return toast.error("Vui lòng nhập câu hỏi!");
    try {
      const res = await apiClient.post("/api/nlp", { question });
      setChartData(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi phân tích câu hỏi");
    }
  };

 useEffect(() => {
  if (!chartData.labels.length || !chartData.data.length) return;

  const ctx = document.getElementById("nlpChart").getContext("2d");
  const chart = new Chart(ctx, {
    type: chartData.chartType,
    data: {
      labels: chartData.labels,
      datasets: [{
        label: chartData.label,
        data: chartData.data,
        backgroundColor: chartData.chartType === 'pie'
          ? ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF']
          : '#36A2EB'
      }]
    },
    options: { responsive: true }
  });

  return () => chart.destroy();
}, [chartData]);


  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Trực quan dữ liệu từ ngôn ngữ tự nhiên</h2>
      <input
        type="text"
        className="w-full p-2 border rounded mb-4"
        placeholder="Ví dụ: Doanh thu theo tháng, sản phẩm bán chạy nhất"
        value={question}
        onChange={e => setQuestion(e.target.value)}
      />
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        onClick={analyzeQuery}
      >
        Phân tích
      </button>
      <div className="mt-6">
        <canvas id="nlpChart" className="w-full h-64"></canvas>
      </div>
      <ToastContainer position="top-right" autoClose={2500} />
    </div>
  );
}
