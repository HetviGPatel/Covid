// components/RatingsChart.js
import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const RatingsChart = ({ data }) => (
  <div style={{ padding: "20px" }}>
    {/* Title */}
    <h3
      style={{
        fontSize: "20px",
        fontWeight: "600",
        marginBottom: "10px",
      }}
    >
      Average Ratings Per Day
    </h3>

    {/* Chart */}
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
        <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} />
        <Tooltip
          contentStyle={{
            backgroundColor: "#fff",
            border: "1px solid #ddd",
            borderRadius: "5px",
            padding: "8px",
          }}
        />
        <Legend
          wrapperStyle={{
            fontSize: "12px",
            paddingTop: "10px",
          }}
        />
        <Line
          type="monotone"
          dataKey="rating"
          stroke="#2563eb"
          strokeWidth={2}
          activeDot={{ r: 8, fill: "#2563eb" }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

export default RatingsChart;
