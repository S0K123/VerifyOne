import React from "react";

function ChartBar({ label, value = 0, color = "#3b82f6" }) {
  const v = typeof value === "number" ? Math.max(0, Math.min(1, value)) : 0;
  const pct = Math.round(v * 100);
  return (
    <div className="bg-white rounded shadow p-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">{label}</div>
        <div className="font-semibold">{pct}%</div>
      </div>
      <div className="h-2 w-full bg-gray-200 rounded mt-2">
        <div className="h-2 rounded" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

export default ChartBar;
