import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ChartBar from "../components/ChartBar";

function Compare() {
  const [history, setHistory] = useState([]);
  const [selected1, setSelected1] = useState(null);
  const [selected2, setSelected2] = useState(null);

  useEffect(() => {
    try {
      const prev = localStorage.getItem("analysisHistory");
      const arr = prev ? JSON.parse(prev) : [];
      setHistory(arr);
    } catch (e) {
      setHistory([]);
    }
  }, []);

  const getScore = (item, type) => {
    if (!item || !item.analysis) return 0;
    const data = item.analysis;
    switch (type) {
      case "final":
        return data.final_score || 0;
      case "supervised":
        return data.supervised_score || 0;
      case "anomaly":
        return data.anomaly_score || 0;
      case "sentiment":
        return data.sentiment_score || 0;
      default:
        return 0;
    }
  };

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900">
            Product Comparison
          </h1>
          <p className="text-gray-600 mt-2">
            Compare fraud risk scores and analysis details side-by-side.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start mb-12">
          {/* Product 1 Selector */}
          <div
            className={`bg-white rounded-xl shadow-sm border-2 p-6 transition-all ${
              selected1
                ? "border-blue-500 ring-4 ring-blue-50"
                : "border-dashed border-gray-300"
            }`}
          >
            <h3 className="text-lg font-semibold mb-4 text-gray-700 flex items-center gap-2">
              <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">
                A
              </span>
              Select First Product
            </h3>
            <select
              className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 py-2 px-3 bg-gray-50"
              onChange={(e) => setSelected1(history[parseInt(e.target.value)])}
            >
              <option value="">Choose from history...</option>
              {history.map((item, i) => (
                <option key={i} value={i}>
                  {item.analysis?.product?.title || `Product ${i + 1}`} -{" "}
                  {new Date(item.ts).toLocaleDateString()}
                </option>
              ))}
            </select>
            {selected1 && (
              <div className="mt-6 text-center">
                <div className="font-bold text-xl text-gray-900 line-clamp-2 h-14">
                  {selected1.analysis?.product?.title || "Untitled"}
                </div>
                <div className="mt-4 inline-block px-4 py-1 rounded-full text-sm font-semibold bg-gray-100 text-gray-600">
                  {selected1.analysis?.product?.seller || "Unknown Seller"}
                </div>
              </div>
            )}
          </div>

          {/* VS Badge (Desktop only) */}
          <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 mt-20 z-10 bg-white rounded-full p-2 shadow-lg">
            <div className="bg-gray-900 text-white font-black text-xl w-10 h-10 flex items-center justify-center rounded-full">
              VS
            </div>
          </div>

          {/* Product 2 Selector */}
          <div
            className={`bg-white rounded-xl shadow-sm border-2 p-6 transition-all ${
              selected2
                ? "border-purple-500 ring-4 ring-purple-50"
                : "border-dashed border-gray-300"
            }`}
          >
            <h3 className="text-lg font-semibold mb-4 text-gray-700 flex items-center gap-2">
              <span className="bg-purple-100 text-purple-800 text-xs font-bold px-2 py-1 rounded">
                B
              </span>
              Select Second Product
            </h3>
            <select
              className="w-full border-gray-300 rounded-lg shadow-sm focus:border-purple-500 focus:ring-purple-500 py-2 px-3 bg-gray-50"
              onChange={(e) => setSelected2(history[parseInt(e.target.value)])}
            >
              <option value="">Choose from history...</option>
              {history.map((item, i) => (
                <option key={i} value={i}>
                  {item.analysis?.product?.title || `Product ${i + 1}`} -{" "}
                  {new Date(item.ts).toLocaleDateString()}
                </option>
              ))}
            </select>
            {selected2 && (
              <div className="mt-6 text-center">
                <div className="font-bold text-xl text-gray-900 line-clamp-2 h-14">
                  {selected2.analysis?.product?.title || "Untitled"}
                </div>
                <div className="mt-4 inline-block px-4 py-1 rounded-full text-sm font-semibold bg-gray-100 text-gray-600">
                  {selected2.analysis?.product?.seller || "Unknown Seller"}
                </div>
              </div>
            )}
          </div>
        </div>

        {selected1 && selected2 && (
          <div className="space-y-8">
            {/* Verdict Section */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl shadow-lg p-8 text-center text-white">
              <h2 className="text-2xl font-bold mb-2">Verdict</h2>
              <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">
                {getScore(selected1, "final") < getScore(selected2, "final")
                  ? "Product A is Safer"
                  : getScore(selected1, "final") > getScore(selected2, "final")
                  ? "Product B is Safer"
                  : "Both have similar risk profiles"}
              </div>
              <p className="mt-2 text-gray-400">
                Based on AI fraud probability analysis
              </p>
            </div>

            {/* Comparison Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="p-4 text-gray-500 font-medium w-1/3">
                      Metric
                    </th>
                    <th className="p-4 text-blue-700 font-bold w-1/3 border-l text-center">
                      Product A
                    </th>
                    <th className="p-4 text-purple-700 font-bold w-1/3 border-l text-center">
                      Product B
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="p-4 font-semibold text-gray-700">
                      Risk Level
                    </td>
                    <td className="p-4 text-center border-l">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-bold ${
                          selected1.analysis?.risk_level === "high"
                            ? "bg-red-100 text-red-800"
                            : selected1.analysis?.risk_level === "medium"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {selected1.analysis?.risk_level?.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4 text-center border-l">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-bold ${
                          selected2.analysis?.risk_level === "high"
                            ? "bg-red-100 text-red-800"
                            : selected2.analysis?.risk_level === "medium"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {selected2.analysis?.risk_level?.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                  <tr className="bg-gray-50/50">
                    <td className="p-4 font-medium text-gray-600">
                      Final Fraud Score
                    </td>
                    <td className="p-4 text-center border-l font-mono text-lg">
                      {Number(getScore(selected1, "final")).toFixed(2)}
                    </td>
                    <td className="p-4 text-center border-l font-mono text-lg">
                      {Number(getScore(selected2, "final")).toFixed(2)}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-medium text-gray-600">
                      Supervised Model Score
                    </td>
                    <td className="p-4 text-center border-l text-gray-600">
                      {Number(getScore(selected1, "supervised")).toFixed(2)}
                    </td>
                    <td className="p-4 text-center border-l text-gray-600">
                      {Number(getScore(selected2, "supervised")).toFixed(2)}
                    </td>
                  </tr>
                  <tr className="bg-gray-50/50">
                    <td className="p-4 font-medium text-gray-600">
                      Anomaly Score
                    </td>
                    <td className="p-4 text-center border-l text-gray-600">
                      {Number(getScore(selected1, "anomaly")).toFixed(2)}
                    </td>
                    <td className="p-4 text-center border-l text-gray-600">
                      {Number(getScore(selected2, "anomaly")).toFixed(2)}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-medium text-gray-600">
                      Sentiment Score
                    </td>
                    <td className="p-4 text-center border-l text-gray-600">
                      {Number(getScore(selected1, "sentiment")).toFixed(2)}
                    </td>
                    <td className="p-4 text-center border-l text-gray-600">
                      {Number(getScore(selected2, "sentiment")).toFixed(2)}
                    </td>
                  </tr>
                  <tr className="bg-gray-50/50">
                    <td className="p-4 font-medium text-gray-600">
                      LLM Risk Score
                    </td>
                    <td className="p-4 text-center border-l text-gray-600">
                      {Number(selected1.analysis?.llm_risk_score || 0).toFixed(
                        2
                      )}
                    </td>
                    <td className="p-4 text-center border-l text-gray-600">
                      {Number(selected2.analysis?.llm_risk_score || 0).toFixed(
                        2
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Visual Charts Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h3 className="text-center font-semibold mb-4 text-blue-700">
                  Product A Analysis
                </h3>
                <ChartBar
                  label="Risk Metrics"
                  value={getScore(selected1, "final")}
                  color="#3b82f6"
                />
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h3 className="text-center font-semibold mb-4 text-purple-700">
                  Product B Analysis
                </h3>
                <ChartBar
                  label="Risk Metrics"
                  value={getScore(selected2, "final")}
                  color="#a855f7"
                />
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default Compare;
