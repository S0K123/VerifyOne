import React from "react";

function Footer() {
  return (
    <footer className="mt-12 border-t bg-white">
      <div className="max-w-7xl mx-auto px-4 py-6 text-sm text-gray-600">
        <div>© {new Date().getFullYear()} VerifyOne · Simple product fraud check</div>
      </div>
    </footer>
  );
}

export default Footer;
