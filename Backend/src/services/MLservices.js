import axios from "axios";

// sample ML function call
export const checkFraudML = async (data) => {
  try {
    const response = await axios.post("http://localhost:5001/predict", {
      name: data.name,
      email: data.email,
      amount: data.amount,
    });

    return response.data; // {fraud_label, fraud_probability}
  } catch (err) {
    console.log("ML Service Error:", err.message);
    return { fraud_label: 0, fraud_probability: 0 }; // fallback
  }
};
