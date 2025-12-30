import React from "react";

function Score({ label, value }) {
  const v = value != null ? Number(value) : null;
  const pct = v != null ? Math.round(Math.min(Math.max(v, 0), 1) * 100) : 0;
  const color = label.toLowerCase().includes("final")
    ? "bg-blue-500"
    : label.toLowerCase().includes("anomaly")
    ? "bg-yellow-500"
    : label.toLowerCase().includes("sentiment")
    ? "bg-purple-500"
    : label.toLowerCase().includes("llm")
    ? "bg-indigo-500"
    : "bg-green-500";
  return (
    <div className="py-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-700">{label}</span>
        <span className="font-semibold">
          {v != null ? v.toFixed(2) : "N/A"}
        </span>
      </div>
      <div className="h-2 w-full bg-gray-200 rounded mt-1">
        <div className={`h-2 rounded ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function FraudReportCard({ analysis }) {
  if (!analysis)
    return <div className="bg-white p-6 rounded shadow">No analysis data</div>;
  const level = analysis.risk_level || "unknown";
  const color =
    level === "high"
      ? "bg-red-100 text-red-700"
      : level === "medium"
      ? "bg-yellow-100 text-yellow-700"
      : "bg-green-100 text-green-700";
  const reasons = [
    ...(analysis.ml_reasons || []),
    ...(analysis.llm_reasons || []),
  ];

  // Compute data completeness from scraped product fields
  // This protects users from overly confident fraud claims when sites block scraping
  const product = analysis.product || {};
  let totalFields = 5;
  let available = 0;
  let missingList = [];
  if (product.title) {
    available = available + 1;
  } else {
    missingList.push("name");
  }
  if (product.price != null) {
    available = available + 1;
  } else {
    missingList.push("price");
  }
  if (product.seller) {
    available = available + 1;
  } else {
    missingList.push("seller");
  }
  if (product.rating != null) {
    available = available + 1;
  } else {
    missingList.push("rating");
  }
  if (Array.isArray(product.reviews) && product.reviews.length > 0) {
    available = available + 1;
  } else {
    missingList.push("reviews");
  }
  const completeness = totalFields > 0 ? available / totalFields : 0;
  let confidence = "LOW";
  if (completeness >= 0.7) {
    confidence = "HIGH";
  } else if (completeness >= 0.4) {
    confidence = "MEDIUM";
  } else {
    confidence = "LOW";
  }

  const completenessPct = Math.round(completeness * 100);
  const veryLow = completeness < 0.25;

  return (
    <div className="bg-white p-6 rounded shadow sticky top-4">
      <h3 className="text-lg font-semibold">Fraud Analysis</h3>
      {veryLow ? (
        <div className="mt-3 px-3 py-2 rounded bg-gray-100 text-gray-700">
          This website limits automated data access. Analysis is based on
          limited publicly available information.
        </div>
      ) : (
        <div className={`mt-3 px-3 py-2 rounded ${color}`}>
          {confidence === "LOW" ? (
            <>Estimated Risk (Low Confidence): {level}</>
          ) : (
            <>Risk: {level}</>
          )}
        </div>
      )}
      {!veryLow && (
        <div className="mt-2 text-sm text-gray-700">
          Confidence: {confidence} · Data completeness: {completenessPct}%
          {missingList.length > 0 && (
            <div className="mt-1 text-xs text-gray-600">
              Missing fields: {missingList.join(", ")}
            </div>
          )}
          {confidence === "LOW" && (
            <div className="mt-1 text-xs text-gray-600">
              Results may be risky and are a potential concern, based on limited
              data.
            </div>
          )}
        </div>
      )}
      {!veryLow && (
        <>
          <div className="mt-4">
            <Score label="Final score" value={analysis.final_score} />
            <Score label="Supervised score" value={analysis.supervised_score} />
            <Score label="Anomaly score" value={analysis.anomaly_score} />
            <Score label="Sentiment score" value={analysis.sentiment_score} />
            <Score label="LLM risk score" value={analysis.llm_risk_score} />
          </div>
          <div className="mt-4">
            <div className="text-sm font-medium">Reasons</div>
            <ul className="mt-2 space-y-1">
              {reasons.length === 0 && (
                <li className="text-sm text-gray-600">No reasons provided</li>
              )}
              {reasons.map((r, i) => (
                <li key={i} className="text-sm text-gray-700">
                  • {r}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

export default FraudReportCard;
