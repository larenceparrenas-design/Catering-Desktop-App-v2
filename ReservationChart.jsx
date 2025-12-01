import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// Custom tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-2 rounded shadow-md border border-gray-200 text-sm">
        <p className="font-semibold">{label}</p>
        {payload.map((p) => (
          <p key={p.dataKey} className="text-green-700">
            {p.dataKey}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Define a set of colors to cycle through for years
const COLORS = ["#34d399", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#10b981"];

const ReservationChart = ({ data }) => {
  // Extract all year keys (exclude 'month')
  const yearKeys = data.length > 0 ? Object.keys(data[0]).filter((k) => k !== "month") : [];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={data}
        margin={{ top: 20, right: 20, left: 0, bottom: 20 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="month" tick={{ fill: "#4b5563", fontSize: 14, fontWeight: 500 }} />
        <YAxis tick={{ fill: "#4b5563", fontSize: 14 }} allowDecimals={false} />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        {yearKeys.map((year, index) => (
          <Bar
            key={year}
            dataKey={year}
            fill={COLORS[index % COLORS.length]}
            radius={[8, 8, 0, 0]}
            barSize={30}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
};

export default ReservationChart;
