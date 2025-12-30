import React from "react";

function ChartDonut({ label, value = 0, color = "#ef4444" }) {
  const v = typeof value === "number" ? Math.max(0, Math.min(1, value)) : 0;
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - v);
  return (
    <div className="bg-white rounded shadow p-4 flex items-center gap-4">
      <svg width="80" height="80">
        <circle
          cx="40"
          cy="40"
          r={r}
          stroke="#e5e7eb"
          strokeWidth="10"
          fill="none"
        />
        <circle
          cx="40"
          cy="40"
          r={r}
          stroke={color}
          strokeWidth="10"
          fill="none"
          strokeDasharray={`${c}`}
          strokeDashoffset={offset}
          transform="rotate(-90 40 40)"
        />
      </svg>
      <div>
        <div className="text-sm text-gray-600">{label}</div>
        <div className="text-xl font-semibold">{(v * 100).toFixed(0)}%</div>
      </div>
    </div>
  );
}

export default ChartDonut;
