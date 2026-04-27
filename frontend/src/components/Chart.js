import React from "react";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement,
  Title, Tooltip, Legend, Filler,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement,
  Title, Tooltip, Legend, Filler
);

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const CATEGORY_COLORS = [
  "#a78bfa","#60a5fa","#34d399","#fbbf24","#f87171",
  "#e879f9","#38bdf8","#4ade80","#fb923c","#f472b6",
];

// ─── Trend Line Chart ─────────────────────────────────────────────────────────
export const TrendChart = ({ monthlyTrend }) => {
  if (!monthlyTrend?.length) return <EmptyChart label="No trend data yet" />;

  const grouped = {};
  monthlyTrend.forEach(({ _id, total }) => {
    const key = `${_id.year}-${String(_id.month).padStart(2, "0")}`;
    if (!grouped[key]) grouped[key] = { income: 0, expense: 0 };
    grouped[key][_id.type] = total;
  });

  const labels = Object.keys(grouped).sort().map((k) => {
    const [y, m] = k.split("-");
    return `${MONTH_NAMES[parseInt(m) - 1]} ${y}`;
  });
  const incomeData = Object.keys(grouped).sort().map((k) => grouped[k].income);
  const expenseData = Object.keys(grouped).sort().map((k) => grouped[k].expense);

  const data = {
    labels,
    datasets: [
      {
        label: "Income",
        data: incomeData,
        borderColor: "#34d399",
        backgroundColor: "rgba(52,211,153,0.08)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#34d399",
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
      },
      {
        label: "Expense",
        data: expenseData,
        borderColor: "#f87171",
        backgroundColor: "rgba(248,113,113,0.08)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#f87171",
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        labels: { color: "rgba(255,255,255,0.6)", font: { family: "DM Sans", size: 12 }, boxWidth: 12, boxHeight: 12, borderRadius: 6 },
      },
      tooltip: {
        backgroundColor: "rgba(15,15,30,0.95)",
        borderColor: "rgba(255,255,255,0.1)",
        borderWidth: 1,
        titleColor: "#fff",
        bodyColor: "rgba(255,255,255,0.7)",
        callbacks: {
          label: (ctx) => ` ₹${ctx.parsed.y.toLocaleString("en-IN")}`,
        },
      },
    },
    scales: {
      x: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "rgba(255,255,255,0.4)", font: { family: "DM Sans", size: 11 } } },
      y: {
        grid: { color: "rgba(255,255,255,0.04)" },
        ticks: {
          color: "rgba(255,255,255,0.4)",
          font: { family: "DM Sans", size: 11 },
          callback: (v) => `₹${(v / 1000).toFixed(0)}k`,
        },
      },
    },
  };

  return (
    <div style={{ height: "240px" }}>
      <Line data={data} options={options} />
    </div>
  );
};

// ─── Doughnut Chart ───────────────────────────────────────────────────────────
export const CategoryDonut = ({ categoryBreakdown }) => {
  if (!categoryBreakdown?.length) return <EmptyChart label="No expense data" />;

  const data = {
    labels: categoryBreakdown.map((c) => c._id),
    datasets: [{
      data: categoryBreakdown.map((c) => c.total),
      backgroundColor: CATEGORY_COLORS,
      borderColor: "rgba(10,10,20,0.8)",
      borderWidth: 3,
      hoverOffset: 8,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "68%",
    plugins: {
      legend: {
        position: "right",
        labels: {
          color: "rgba(255,255,255,0.6)",
          font: { family: "DM Sans", size: 11 },
          boxWidth: 10,
          boxHeight: 10,
          padding: 12,
        },
      },
      tooltip: {
        backgroundColor: "rgba(15,15,30,0.95)",
        borderColor: "rgba(255,255,255,0.1)",
        borderWidth: 1,
        titleColor: "#fff",
        bodyColor: "rgba(255,255,255,0.7)",
        callbacks: {
          label: (ctx) => ` ₹${ctx.parsed.toLocaleString("en-IN")}`,
        },
      },
    },
  };

  return (
    <div style={{ height: "220px" }}>
      <Doughnut data={data} options={options} />
    </div>
  );
};

// ─── Bar Chart ────────────────────────────────────────────────────────────────
export const CategoryBar = ({ categoryBreakdown }) => {
  if (!categoryBreakdown?.length) return <EmptyChart label="No data" />;

  const top6 = categoryBreakdown.slice(0, 6);

  const data = {
    labels: top6.map((c) => c._id),
    datasets: [{
      label: "Spending",
      data: top6.map((c) => c.total),
      backgroundColor: CATEGORY_COLORS.slice(0, 6).map(c => c + "cc"),
      borderColor: CATEGORY_COLORS.slice(0, 6),
      borderWidth: 1,
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(15,15,30,0.95)",
        borderColor: "rgba(255,255,255,0.1)",
        borderWidth: 1,
        callbacks: { label: (ctx) => ` ₹${ctx.parsed.y.toLocaleString("en-IN")}` },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: "rgba(255,255,255,0.4)", font: { family: "DM Sans", size: 11 } } },
      y: {
        grid: { color: "rgba(255,255,255,0.04)" },
        ticks: {
          color: "rgba(255,255,255,0.4)",
          font: { family: "DM Sans", size: 11 },
          callback: (v) => `₹${(v / 1000).toFixed(0)}k`,
        },
      },
    },
  };

  return (
    <div style={{ height: "220px" }}>
      <Bar data={data} options={options} />
    </div>
  );
};

const EmptyChart = ({ label }) => (
  <div style={{ height: "220px", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <p style={{ color: "rgba(255,255,255,0.2)", fontFamily: "'DM Sans', sans-serif", fontSize: "14px" }}>{label}</p>
  </div>
);

export default { TrendChart, CategoryDonut, CategoryBar };
