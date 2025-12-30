import React, { useMemo, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import LinkInputCard from "../components/LinkInputCard";
import ChartDonut from "../components/ChartDonut";
import ChartBar from "../components/ChartBar";
import ChartMultiBar from "../components/ChartMultiBar";
import ChartPie from "../components/ChartPie";

function Stat() {
  return null;
}

function extractKeyPoints(reviews) {
  const keyPoints = [];
  const keywords = [
    "good",
    "bad",
    "excellent",
    "poor",
    "great",
    "terrible",
    "love",
    "hate",
    "recommend",
    "not recommend",
    "quality",
    "price",
    "delivery",
    "service",
  ];

  reviews.forEach((review) => {
    const sentences = review
      .split(/[.!?]+/)
      .filter((s) => s.trim().length > 10);
    sentences.forEach((sentence) => {
      const lower = sentence.toLowerCase();
      if (keywords.some((kw) => lower.includes(kw))) {
        keyPoints.push(sentence.trim());
      }
    });
  });

  return keyPoints.slice(0, 10); // Limit to 10 key points
}

function Dashboard() {
  const location = useLocation();
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState([]);
  const data = useMemo(() => {
    const st = location.state?.analysis;
    if (st) return st;
    try {
      const raw = localStorage.getItem("lastAnalysis");
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }, [location.state]);
  const shown = current || data;

  // Compute data completeness + confidence to avoid strong claims on sparse data
  let completeness = 0;
  let completenessPct = 0;
  let confidence = "LOW";
  let veryLow = false;
  let missingList = [];
  if (shown && shown.product) {
    const p = shown.product;
    let totalFields = 5;
    let available = 0;
    if (p.title) {
      available = available + 1;
    } else {
      missingList.push("name");
    }
    if (p.price != null) {
      available = available + 1;
    } else {
      missingList.push("price");
    }
    if (p.seller) {
      available = available + 1;
    } else {
      missingList.push("seller");
    }
    if (p.rating != null) {
      available = available + 1;
    } else {
      missingList.push("rating");
    }
    if (Array.isArray(p.reviews) && p.reviews.length > 0) {
      available = available + 1;
    } else {
      missingList.push("reviews");
    }
    completeness = totalFields > 0 ? available / totalFields : 0;
    completenessPct = Math.round(completeness * 100);
    if (completeness >= 0.7) {
      confidence = "HIGH";
    } else if (completeness >= 0.4) {
      confidence = "MEDIUM";
    } else {
      confidence = "LOW";
    }
    veryLow = completeness < 0.25;
  }

  useEffect(() => {
    try {
      const prev = localStorage.getItem("analysisHistory");
      const arr = prev ? JSON.parse(prev) : [];
      setHistory(arr);
    } catch (e) {
      setHistory([]);
    }
  }, [shown]);

  return (
    <div
      className="min-h-screen bg-gray-100"
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-semibold">Fraud Analysis Dashboard</h1>
        <div className="bg-white rounded shadow p-6 mt-4 mb-6">
          <div className="text-sm text-gray-700 mb-4 font-medium">
            {shown
              ? "Analyze another product:"
              : "No analysis yet. Paste a product link below to populate the dashboard."}
          </div>
          <LinkInputCard
            onAnalyzed={(a) => {
              try {
                localStorage.setItem("lastAnalysis", JSON.stringify(a));
              } catch (e) {}
              setCurrent(a);
            }}
          />
        </div>
        {shown && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {shown.product?.title || "Untitled Product"}
                    </h2>
                    <div className="mt-2 flex flex-wrap gap-3 text-sm text-gray-600">
                      <span className="bg-gray-100 px-2 py-1 rounded">
                        Seller: {shown.product?.seller || "Unknown"}
                      </span>
                      <span className="bg-gray-100 px-2 py-1 rounded">
                        Price:{" "}
                        {shown.product?.price != null
                          ? `$${shown.product.price}`
                          : "N/A"}
                      </span>
                      <span className="bg-gray-100 px-2 py-1 rounded flex items-center">
                        Rating:{" "}
                        <span className="ml-1 font-semibold text-yellow-600">
                          {shown.product?.rating != null
                            ? shown.product.rating
                            : "N/A"}
                        </span>
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">
                        Risk Level
                      </div>
                      <div
                        className={`text-lg font-bold px-3 py-1 rounded-full border ${
                          shown.risk_level === "high"
                            ? "bg-red-50 text-red-700 border-red-200"
                            : shown.risk_level === "medium"
                            ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                            : "bg-green-50 text-green-700 border-green-200"
                        }`}
                      >
                        {shown.risk_level
                          ? shown.risk_level.toUpperCase()
                          : "UNKNOWN"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">
                        Trust Score
                      </div>
                      <div className="text-2xl font-bold text-blue-600">
                        {Math.round((1 - shown.final_score) * 100)}/100
                      </div>
                    </div>
                  </div>
                </div>

                {!veryLow && (
                  <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                      <div className="text-xs text-gray-500">Confidence</div>
                      <div className="font-semibold text-gray-900">
                        {confidence}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">
                        Data Completeness
                      </div>
                      <div className="font-semibold text-gray-900">
                        {completenessPct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">
                        Missing Fields
                      </div>
                      <div className="font-semibold text-gray-900">
                        {missingList.length > 0 ? missingList.length : "None"}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Analysis Date</div>
                      <div className="font-semibold text-gray-900">
                        {new Date().toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                )}

                {veryLow && (
                  <div className="mt-4 p-4 bg-orange-50 text-orange-800 rounded text-sm border border-orange-200">
                    <strong>Limited Data Warning:</strong> This website limits
                    automated access. Results are based on partial information.
                  </div>
                )}
              </div>

              {!veryLow && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Charts Section */}
                  <div className="md:col-span-2 space-y-6">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Risk Analysis Breakdown
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="flex flex-col items-center justify-center">
                          <ChartDonut
                            label="Fraud Probability"
                            value={shown.final_score}
                            color={
                              shown.final_score > 0.7 ? "#ef4444" : "#3b82f6"
                            }
                          />
                          <p className="mt-2 text-sm text-gray-500 text-center">
                            Overall likelihood of this product being fraudulent
                          </p>
                        </div>
                        <div className="w-full">
                          <ChartMultiBar
                            data={[
                              {
                                label: "Supervised",
                                value: shown.supervised_score || 0,
                              },
                              {
                                label: "Anomaly",
                                value: shown.anomaly_score || 0,
                              },
                              {
                                label: "Sentiment",
                                value: shown.sentiment_score || 0,
                              },
                              {
                                label: "LLM",
                                value: shown.llm_risk_score || 0,
                              },
                            ]}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Review Analysis */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Key Insights from Reviews
                      </h3>
                      {(shown.product?.reviews || []).length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {extractKeyPoints(shown.product.reviews).map(
                            (point, i) => (
                              <div
                                key={i}
                                className="flex items-start gap-2 text-sm text-gray-700 bg-gray-50 p-3 rounded"
                              >
                                <span className="text-green-500 mt-0.5">✓</span>
                                <span>{point}</span>
                              </div>
                            )
                          )}
                          {extractKeyPoints(shown.product.reviews).length ===
                            0 && (
                            <div className="text-sm text-gray-600 col-span-2">
                              No specific key points extracted from reviews.
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500 italic">
                          No reviews available for text analysis.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Reasons Section */}
                  <div className="space-y-6">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Detection Reasons
                      </h3>
                      <div className="space-y-3">
                        {[
                          ...(shown.ml_reasons || []),
                          ...(shown.llm_reasons || []),
                          ...(shown.text_reasons || []),
                          ...(shown.image_reasons || []),
                        ].length === 0 ? (
                          <p className="text-sm text-gray-500 italic">
                            No specific flags raised.
                          </p>
                        ) : (
                          [
                            ...(shown.ml_reasons || []),
                            ...(shown.llm_reasons || []),
                            ...(shown.text_reasons || []),
                            ...(shown.image_reasons || []),
                          ].map((r, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-2 text-sm text-gray-700 p-2 bg-red-50 rounded border border-red-100"
                            >
                              <span className="text-red-500 mt-0.5">⚠</span>
                              <span>{r}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* History Teaser (or move history to full width below) */}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {/* Analysis History Table */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-900">
              Recent Analysis History
            </h3>
            <button
              className="text-xs text-red-600 hover:text-red-800 font-medium"
              onClick={() => {
                localStorage.removeItem("analysisHistory");
                setHistory([]);
              }}
            >
              Clear History
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 uppercase font-medium text-xs">
                <tr>
                  <th className="px-6 py-3">Product Title</th>
                  <th className="px-6 py-3">Link</th>
                  <th className="px-6 py-3">Risk Level</th>
                  <th className="px-6 py-3">Score</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {history.length === 0 && (
                  <tr>
                    <td
                      className="px-6 py-4 text-center text-gray-500"
                      colSpan={6}
                    >
                      No history available yet.
                    </td>
                  </tr>
                )}
                {history.map((h, i) => (
                  <tr key={i} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 max-w-xs truncate">
                      {h.analysis?.product?.title || "Untitled"}
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate">
                      <a
                        className="text-blue-600 hover:text-blue-800"
                        href={h.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {h.url}
                      </a>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          h.analysis?.risk_level === "high"
                            ? "bg-red-100 text-red-800"
                            : h.analysis?.risk_level === "medium"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {h.analysis?.risk_level || "unknown"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {typeof h.analysis?.final_score !== "undefined"
                        ? Number(h.analysis.final_score).toFixed(2)
                        : "N/A"}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(h.ts).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        className="text-blue-600 hover:text-blue-800 font-medium text-xs border border-blue-200 px-3 py-1 rounded hover:bg-blue-50"
                        onClick={() => setCurrent(h.analysis)}
                      >
                        View Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Dashboard;
