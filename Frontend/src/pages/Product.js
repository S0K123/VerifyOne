import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import ProductDetailCard from "../components/ProductDetailCard";
import FraudReportCard from "../components/FraudReportCard";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";
import ChatBot from "../components/ChatBot";

function Product() {
  const location = useLocation();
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
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (data) {
      try {
        localStorage.setItem("lastAnalysis", JSON.stringify(data));
      } catch (e) {}
    }
  }, [data]);

  useEffect(() => {
    try {
      const prev = localStorage.getItem("analysisHistory");
      const arr = prev ? JSON.parse(prev) : [];
      setHistory(arr);
    } catch (e) {
      setHistory([]);
    }
  }, [data]);

  return (
    <div
      className="min-h-screen bg-gray-100 flex flex-col"
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8 flex-1">
        {/* Tabs */}
        <div className="bg-white rounded shadow mb-6">
          <div className="flex border-b">
            <button
              className={`px-6 py-3 font-medium ${
                activeTab === "overview"
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-600"
              }`}
              onClick={() => setActiveTab("overview")}
            >
              Overview
            </button>
            <button
              className={`px-6 py-3 font-medium ${
                activeTab === "analysis"
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-600"
              }`}
              onClick={() => setActiveTab("analysis")}
            >
              Fraud Analysis
            </button>
          </div>
        </div>

        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <ProductDetailCard product={data?.product} />
            </div>
            <div className="space-y-4">
              <div className="bg-white rounded shadow p-4">
                <h3 className="font-medium mb-2">Quick Actions</h3>
                <button
                  onClick={() => navigate("/dashboard")}
                  className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                >
                  View Detailed Analysis
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "analysis" && (
          <div className="space-y-6">
            <FraudReportCard analysis={data} />
            <div className="text-center">
              <button
                onClick={() => navigate("/dashboard")}
                className="bg-green-600 text-white px-6 py-3 rounded hover:bg-green-700"
              >
                View Full Dashboard
              </button>
            </div>
          </div>
        )}
      </main>
      <ChatBot initialAnalysis={data} />
      <Footer />
    </div>
  );
}

export default Product;
