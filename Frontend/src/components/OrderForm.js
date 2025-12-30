import React, { useState } from "react";
import { validateOrder } from "../utils/validators";

function OrderForm({addOrder}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function HandleSubmit(e) {
    e.preventDefault();
    /*console.log(name, email, amount);
    if (!name || !email || !amount){
       setError("Do fill all the required details.");
       setSuccess("");
       return;
    }*/
    const newOrder = { name, email, amount };
    const validateError = validateOrder(newOrder);
    if (validateError) {
      setError(validateError);
      setSuccess("");
      return;
    }

    addOrder(newOrder);
    setSuccess("Order Submitted");
    setError("");

    setName("");
    setEmail("");
    setAmount("");
  }

  return (
    <div className="order-form-container">
      {error && <p className="msg error">{error}</p>}
      {success && <p className="msg success">{success}</p>}

      <form onSubmit={HandleSubmit} className="order-form">
        <div className="form-group">
          <label>Name</label>
          <input
            type="text"
            placeholder="Enter name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            placeholder="email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Amount</label>
          <input
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <button type="submit" className="submit-btn">
          Submit Order
        </button>
      </form>
    </div>
  );
}

export default OrderForm;
