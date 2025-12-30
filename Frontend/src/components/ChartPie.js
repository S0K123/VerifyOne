import React from "react";

function ChartPie({
  data = [],
  colors = ["#3b82f6", "#22c55e", "#eab308", "#ef4444"],
}) {
  const total = data.reduce((sum, d) => sum + (d.value || 0), 0);
  let cumulative = 0;
  return (
    <div className="bg-white rounded shadow p-4">
      <div className="text-sm text-gray-600 mb-3">Risk Distribution</div>
      <div className="flex items-center gap-4">
        <svg width="100" height="100">
          {data.map((item, i) => {
            const angle = (item.value / total) * 360;
            const startAngle = cumulative;
            cumulative += angle;
            const endAngle = cumulative;
            const largeArc = angle > 180 ? 1 : 0;
            const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
            const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
            const x2 = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
            const y2 = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);
            return (
              <path
                key={i}
                d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
                fill={colors[i % colors.length]}
              />
            );
          })}
        </svg>
        <div className="space-y-1">
          {data.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded"
                style={{ backgroundColor: colors[i % colors.length] }}
              />
              <span className="text-sm">
                {item.label}: {Math.round((item.value / total) * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ChartPie;
