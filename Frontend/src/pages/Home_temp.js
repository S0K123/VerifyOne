import React from "react";
import OrderForm from "../components/OrderForm";
import OrderTable from "../components/OrderTable";

function Home({ orders, addOrder }) {
  return (
    <div className="home-container">
      {/* Dashboard Section */}
      <div className="dashboard-box">
        <h2>Dashboard Overview</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Orders</h3>
            <p>{orders.length}</p>
          </div>

          <div className="stat-card">
            <h3>Suspicious Emails</h3>
            <p>0</p>
          </div>

          <div className="stat-card">
            <h3>Flagged Transactions</h3>
            <p>0</p>
          </div>
        </div>
      </div>

      {/* Form + Table Section */}
      <div className="content-flex">
        <OrderForm addOrder={addOrder} />
        <OrderTable orders={orders} />
      </div>
    </div>
  );
}

export default Home;
