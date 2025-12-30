import React, { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import client from "../api/client";

function Field({ label, type = "text", value, onChange, placeholder }) {
  return (
    <div className="mb-4">
      <div className="text-sm text-gray-700 mb-1">{label}</div>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border rounded px-3 py-2"
      />
    </div>
  );
}

function RiskCheck() {
  const [form, setForm] = useState({
    orderValue: "",
    paymentAttempts: "",
    codRequested: false,
    cardDeclines: "",
    refundReason: "",
    ipCountry: "",
    shippingCountry: "",
    billingCountry: "",
    profileAgeDays: "",
    pastOrders: "",
    failedTransactions: "",
  });

  const [alerts, setAlerts] = useState([]);
  const [server, setServer] = useState(null);
  const [error, setError] = useState(null);
  const [lastRisk, setLastRisk] = useState(null);
  const [showRaw, setShowRaw] = useState(false);

  // Simulation: legit buyer values
  const simulateLegit = () => {
    setForm({
      orderValue: "249",
      paymentAttempts: "1",
      codRequested: false,
      cardDeclines: "0",
      refundReason: "",
      ipCountry: "US",
      shippingCountry: "US",
      billingCountry: "US",
      profileAgeDays: "120",
      pastOrders: "5",
      failedTransactions: "0",
    });
    setAlerts([]);
    setServer(null);
    setError(null);
  };

  // Simulation: fraud-like buyer values
  const simulateFraud = () => {
    setForm({
      orderValue: "1200",
      paymentAttempts: "4",
      codRequested: true,
      cardDeclines: "3",
      refundReason: "gift card refund",
      ipCountry: "IN",
      shippingCountry: "US",
      billingCountry: "CA",
      profileAgeDays: "3",
      pastOrders: "0",
      failedTransactions: "3",
    });
    setAlerts([]);
    setServer(null);
    setError(null);
  };

  const getReasonDescription = (code) => {
    const map = {
      multiple_attempts_with_cod:
        "High risk: Multiple payment attempts with COD request often indicates testing stolen cards.",
      high_card_declines:
        "Critical: High number of card declines suggests attempts to use invalid/stolen credentials.",
      high_value_new_profile:
        "Suspicious: High-value order from a new profile is a common fraud pattern.",
      new_account:
        "Caution: Account is less than 7 days old, carrying higher statistical risk.",
      repeated_failed_transactions:
        "Warning: Repeated failed transactions indicate payment method issues or guessing.",
      ip_shipping_mismatch:
        "Location Mismatch: IP location differs from shipping address (Potential Proxy/VPN).",
      billing_shipping_mismatch:
        "Address Mismatch: Billing country differs from shipping country.",
      suspicious_refund_reason:
        "Policy Abuse Risk: Refund reason contains suspicious keywords (e.g., gift, coupon).",
    };
    return map[code] || code.replace(/_/g, " ");
  };

  const runRules = async () => {
    const a = [];
    const orderValue = Number(form.orderValue || 0);
    const paymentAttempts = Number(form.paymentAttempts || 0);
    const cardDeclines = Number(form.cardDeclines || 0);
    const profileAgeDays = Number(form.profileAgeDays || 0);
    const pastOrders = Number(form.pastOrders || 0);
    const failedTransactions = Number(form.failedTransactions || 0);
    if (form.codRequested && paymentAttempts >= 3)
      a.push("Multiple attempts with COD requested");
    if (cardDeclines >= 2) a.push("High card decline count");
    if (orderValue > 500 && pastOrders < 1)
      a.push("High value order from new profile");
    if (profileAgeDays < 7) a.push("New account profile");
    if (failedTransactions >= 2) a.push("Repeated failed transactions");
    if (
      form.ipCountry &&
      form.shippingCountry &&
      form.ipCountry !== form.shippingCountry
    )
      a.push("IP and shipping country mismatch");
    if (
      form.billingCountry &&
      form.shippingCountry &&
      form.billingCountry !== form.shippingCountry
    )
      a.push("Billing and shipping mismatch");
    if (form.refundReason && form.refundReason.toLowerCase().includes("gift"))
      a.push("Suspicious refund reason");
    setAlerts(a);
    setError(null);

    try {
      const prev =
        server?.risk_score != null ? Number(server.risk_score) : null;
      const r = await client.post("/api/risk-check", form);
      if (prev != null) setLastRisk(prev);
      setServer(r.data);

      // Save to history for comparison
      try {
        const historyItem = {
          ts: Date.now(),
          url: "Manual Risk Check",
          analysis: {
            ...r.data,
            product: {
              title: `Risk Check #${Math.floor(Math.random() * 1000)}`,
              seller: "Manual Entry",
              price: form.orderValue,
            },
            risk_level: r.data.risk_level?.toLowerCase(),
            final_score: r.data.dl_fraud_probability || r.data.risk_score || 0,
            supervised_score: r.data.risk_score || 0,
            anomaly_score: r.data.behavior_anomaly_score || 0,
          },
        };
        const prevHistory = localStorage.getItem("analysisHistory");
        const arr = prevHistory ? JSON.parse(prevHistory) : [];
        arr.unshift(historyItem);
        localStorage.setItem(
          "analysisHistory",
          JSON.stringify(arr.slice(0, 50))
        );
      } catch (e) {
        console.error("Failed to save history", e);
      }
    } catch (e) {
      console.error("Risk check failed", e);
      setServer(null);
      setError(
        "Analysis failed. Please ensure the backend and ML services are running."
      );
    }
  };

  const update = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  return (
    <div
      className="min-h-screen bg-gray-100"
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Advanced Risk Analysis
          </h1>
          <p className="text-gray-600 mt-2">
            Evaluate transaction legitimacy using multi-factor AI assessment.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Input Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Simulation Tools */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Simulation Tools
                </h3>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  Dev Mode
                </span>
              </div>
              <div className="flex gap-3">
                <button
                  className="flex-1 py-2 px-4 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 rounded-lg text-sm font-medium transition-colors"
                  onClick={simulateLegit}
                >
                  Fill Legit Data
                </button>
                <button
                  className="flex-1 py-2 px-4 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg text-sm font-medium transition-colors"
                  onClick={simulateFraud}
                >
                  Fill Fraud Data
                </button>
              </div>
            </div>

            {/* Main Form */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Transaction Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Field
                  label="Order Value ($)"
                  value={form.orderValue}
                  onChange={update("orderValue")}
                  placeholder="0.00"
                />
                <Field
                  label="Payment Attempts"
                  value={form.paymentAttempts}
                  onChange={update("paymentAttempts")}
                  placeholder="0"
                />
                <Field
                  label="Card Declines"
                  value={form.cardDeclines}
                  onChange={update("cardDeclines")}
                  placeholder="0"
                />
                <div className="mb-4 flex items-center h-full pt-6">
                  <label className="inline-flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                      checked={form.codRequested}
                      onChange={(e) => update("codRequested")(e.target.checked)}
                    />
                    <span className="text-gray-700 font-medium">
                      COD Requested
                    </span>
                  </label>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
                  Geolocation & Profile
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field
                    label="IP Country"
                    value={form.ipCountry}
                    onChange={update("ipCountry")}
                    placeholder="US"
                  />
                  <Field
                    label="Shipping Country"
                    value={form.shippingCountry}
                    onChange={update("shippingCountry")}
                    placeholder="US"
                  />
                  <Field
                    label="Billing Country"
                    value={form.billingCountry}
                    onChange={update("billingCountry")}
                    placeholder="US"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <Field
                    label="Profile Age (Days)"
                    value={form.profileAgeDays}
                    onChange={update("profileAgeDays")}
                    placeholder="0"
                  />
                  <Field
                    label="Past Orders"
                    value={form.pastOrders}
                    onChange={update("pastOrders")}
                    placeholder="0"
                  />
                  <Field
                    label="Failed Txns"
                    value={form.failedTransactions}
                    onChange={update("failedTransactions")}
                    placeholder="0"
                  />
                </div>
                <div className="mt-4">
                  <Field
                    label="Refund Reason (if any)"
                    value={form.refundReason}
                    onChange={update("refundReason")}
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div className="mt-8">
                <button
                  className="w-full bg-gray-900 hover:bg-black text-white text-lg font-bold py-4 rounded-xl shadow-lg transform transition hover:-translate-y-0.5"
                  onClick={runRules}
                >
                  Analyze Risk
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="p-6 bg-gray-50 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-900">
                  Detailed Analysis
                </h3>
                {!server && !error && (
                  <p className="text-sm text-gray-500">
                    Waiting for analysis...
                  </p>
                )}
                {error && (
                  <div className="mt-2 p-3 bg-red-50 text-red-700 text-sm rounded border border-red-200 flex items-center gap-2">
                    <span>⚠️</span>
                    {error}
                  </div>
                )}
              </div>

              {server ? (
                <div className="p-6">
                  {/* Risk Analysis Report */}
                  <div className="mb-8">
                    <h4 className="text-sm font-bold text-gray-900 mb-4">
                      Risk Analysis Report
                    </h4>

                    <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div>
                        <div className="text-xs text-gray-500 uppercase font-semibold">
                          Risk Score
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {Number((server.risk_score || 0) * 100).toFixed(0)}
                          /100
                        </div>
                      </div>
                      <div className="h-8 w-px bg-gray-300"></div>
                      <div>
                        <div className="text-xs text-gray-500 uppercase font-semibold">
                          Risk Level
                        </div>
                        <div
                          className={`text-xl font-bold ${
                            server.risk_level?.toLowerCase() === "high"
                              ? "text-red-600"
                              : server.risk_level?.toLowerCase() === "medium"
                              ? "text-yellow-600"
                              : "text-green-600"
                          }`}
                        >
                          {server.risk_level?.toUpperCase()}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {(server.reasons || []).length > 0 ? (
                        (server.reasons || []).map((r, i) => (
                          <div
                            key={`server-${i}`}
                            className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-100"
                          >
                            <div className="mt-1 text-red-500">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                            <div className="text-sm text-gray-800">
                              <span className="font-semibold block mb-1 capitalize">
                                {r.replace(/_/g, " ")}
                              </span>
                              {getReasonDescription(r)}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
                          <div className="text-green-500">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-5 w-5"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </div>
                          <div className="text-sm text-gray-800">
                            No significant ML risk factors detected. Transaction
                            appears normal.
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-400">
                  <div className="text-4xl mb-3">🛡️</div>
                  <p>
                    Enter transaction details and click Analyze to view the risk
                    report.
                  </p>
                </div>
              )}
            </div>

            {/* Behavioral Stats Card */}
            {server && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-sm font-bold text-gray-900 uppercase mb-4">
                  Behavioral Intelligence
                </h3>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">Seq Length</div>
                    <div className="text-xl font-mono font-semibold text-gray-800">
                      {server.behavior_sequence_length || "N/A"}
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">
                      Anomaly Score
                    </div>
                    <div className="text-xl font-mono font-semibold text-gray-800">
                      {Number(server.behavior_anomaly_score || 0).toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {server && (
              <div className="text-right">
                <button
                  onClick={() => setShowRaw(!showRaw)}
                  className="text-xs text-gray-500 underline hover:text-gray-800"
                >
                  {showRaw ? "Hide Raw Data" : "View Raw Response"}
                </button>
                {showRaw && (
                  <pre className="text-left text-xs bg-gray-100 p-4 rounded-lg overflow-auto mt-2 max-h-60 border border-gray-200">
                    {JSON.stringify(server, null, 2)}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default RiskCheck;
