import React from "react";

function ChartMultiBar({
  data = [],
  colors = ["#3b82f6", "#22c55e", "#eab308"],
}) {
  const maxValue = Math.max(...data.map((d) => d.value || 0));
  return (
    <div className="bg-white rounded shadow p-4">
      <div className="text-sm text-gray-600 mb-3">Risk Score Breakdown</div>
      <div className="flex items-end gap-2 h-32">
        {data.map((item, i) => {
          const height = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
          return (
            <div key={i} className="flex-1 flex flex-col items-center">
              <div
                className="w-full rounded-t"
                style={{
                  height: `${height}%`,
                  backgroundColor: colors[i % colors.length],
                  minHeight: "4px",
                }}
              />
              <div className="text-xs text-gray-600 mt-1 text-center">
                {item.label}
              </div>
              <div className="text-xs font-semibold">
                {Math.round(item.value * 100)}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ChartMultiBar;
