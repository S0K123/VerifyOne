import React, { useEffect, useMemo, useRef, useState } from "react";
import client from "../api/client";

function Bubble({ role, text }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`${
          isUser ? "bg-yellow-100" : "bg-gray-100"
        } max-w-[80%] px-3 py-2 rounded mb-2 text-sm`}
      >
        {text}
      </div>
    </div>
  );
}

function ChatBot({ initialAnalysis }) {
  const [analysis, setAnalysis] = useState(initialAnalysis || null);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Ask me about the product. I can explain price, seller, rating, risk level and reasons. Use 'refresh' to re-scrape.",
    },
  ]);
  const [input, setInput] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    setAnalysis(initialAnalysis || null);
  }, [initialAnalysis]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const productUrl = useMemo(() => analysis?.product?.url || "", [analysis]);

  const answerFor = async (q) => {
    if (!analysis) return "No product data yet. Analyze a product first.";
    try {
      const r = await client.post("/api/chat", {
        analysis,
        product: analysis.product,
        question: q,
      });
      return r.data?.answer || "No answer";
    } catch (e) {
      return "Service unavailable right now.";
    }
  };

  const send = async () => {
    const q = input.trim();
    if (!q) return;
    setMessages((m) => [...m, { role: "user", text: q }]);
    setInput("");
    const a = await answerFor(q);
    setMessages((m) => [...m, { role: "assistant", text: a }]);
  };

  const refresh = async () => {
    if (!productUrl) return;
    setRefreshing(true);
    try {
      const r = await client.post("/api/analyze", { productLink: productUrl });
      setAnalysis(r.data);
      setMessages((m) => [
        ...m,
        { role: "assistant", text: "Data refreshed from source." },
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: "Unable to refresh right now." },
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="bg-white rounded shadow">
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <div className="font-medium">Product Chat</div>
        <button
          className="text-sm bg-gray-100 px-3 py-1 rounded"
          onClick={refresh}
          disabled={refreshing || !productUrl}
        >
          {refreshing ? "Refreshing..." : "Refresh data"}
        </button>
      </div>
      <div ref={listRef} className="h-64 overflow-y-auto px-4 py-3">
        {messages.map((m, i) => (
          <Bubble key={i} role={m.role} text={m.text} />
        ))}
      </div>
      <div className="px-4 py-3 border-t flex gap-2">
        <input
          className="flex-1 border rounded px-3 py-2"
          placeholder="Ask about price, seller, rating, risk..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          className="bg-yellow-500 hover:bg-yellow-600 text-black px-4 py-2 rounded"
          onClick={send}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default ChatBot;
