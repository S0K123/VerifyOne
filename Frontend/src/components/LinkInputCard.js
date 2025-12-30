import React, { useState } from "react";
import client from "../api/client";

function LinkInputCard({ onAnalyzed }) {
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    const trimmed = (link || "").trim();
    if (!trimmed || !trimmed.startsWith("http")) {
      setError("Enter a valid product URL");
      return;
    }
    setLoading(true);
    try {
      const r = await client.post("/api/analyze", { productLink: trimmed });
      try {
        localStorage.setItem("lastAnalysis", JSON.stringify(r.data));
        const prev = localStorage.getItem("analysisHistory");
        const arr = prev ? JSON.parse(prev) : [];
        const item = { url: trimmed, analysis: r.data, ts: Date.now() };
        const next = [item, ...arr].slice(0, 20);
        localStorage.setItem("analysisHistory", JSON.stringify(next));
      } catch (e) {}
      if (onAnalyzed) {
        onAnalyzed(r.data);
      } else {
        try {
          localStorage.setItem("lastAnalysis", JSON.stringify(r.data));
        } catch (e) {}
        window.location.assign("/product");
      }
    } catch (e) {
      setError("Unable to analyze link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex gap-0 shadow">
        <input
          className="flex-1 border border-gray-300 rounded-l px-4 py-3 focus:outline-none"
          placeholder="Paste product link e.g. https://www.amazon.com/..."
          value={link}
          onChange={(e) => setLink(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !loading) submit();
          }}
          disabled={loading}
        />
        <button
          className="bg-yellow-500 hover:bg-yellow-600 text-black px-6 py-3 rounded-r font-medium"
          onClick={submit}
          disabled={loading}
        >
          {loading ? "Analyzing..." : "Analyze Product"}
        </button>
      </div>
      {error && <p className="text-red-600 mt-2 text-sm">{error}</p>}
      <p className="text-xs text-gray-500 mt-2">
        We only use the URL to fetch public product info.
      </p>
    </div>
  );
}

export default LinkInputCard;
