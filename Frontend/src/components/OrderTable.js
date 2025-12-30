import React from "react";

function OrderTable({ orders }) {
  return (
    <div className="order-table-container">
      <h2 className="table-title">Your Orders List</h2>

      {orders.length === 0 && <p className="empty-text">No orders yet.</p>}

      {orders.length > 0 && (
        <table className="order-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Amount</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order, index) => (
              <tr key={index}>
                <td>{order.name}</td>
                <td>{order.email}</td>
                <td>{order.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default OrderTable;
