import React from "react";
import { Link } from "react-router-dom";

function Header() {
  const refresh = () => {
    try {
      localStorage.removeItem("lastAnalysis");
      localStorage.removeItem("analysisHistory");
    } catch (e) {}
    window.location.reload();
  };
  return (
    <header className="w-full bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold text-blue-600">
          VerifyOne
        </Link>
        <nav className="hidden md:flex space-x-6 items-center">
          <Link
            to="/"
            className="text-gray-700 hover:text-blue-600 transition-colors"
          >
            Home
          </Link>
          <Link
            to="/product"
            className="text-gray-700 hover:text-blue-600 transition-colors"
          >
            Products
          </Link>
          <Link
            to="/compare"
            className="text-gray-700 hover:text-blue-600 transition-colors"
          >
            Compare
          </Link>
          <Link
            to="/dashboard"
            className="text-gray-700 hover:text-blue-600 transition-colors"
          >
            Analysis
          </Link>
          <Link
            to="/risk-check"
            className="text-gray-700 hover:text-blue-600 transition-colors"
          >
            Risk Check
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <div className="text-sm text-gray-500">Fraud Detection Made Simple</div>
          <button
            onClick={refresh}
            className="text-xs px-3 py-2 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200 transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
