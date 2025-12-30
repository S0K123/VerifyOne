import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Product from "./pages/Product";
import Compare from "./pages/Compare";
import RiskCheck from "./pages/RiskCheck";
import "./App.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/product" element={<Product />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/risk-check" element={<RiskCheck />} />
      </Routes>
    </Router>
  );
}

export default App;
