import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import LinkInputCard from "../components/LinkInputCard";

function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-grow flex items-center justify-center">
        <div className="w-full max-w-2xl px-4">
          <h1 className="text-4xl font-bold text-center text-gray-900 mb-8">
            Verify Your Product
          </h1>
          <LinkInputCard />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Home;
