import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, default: "" },
    amount: { type: Number, required: true },
    address: { type: String, required: true},
    phone: { type: String, required: true},
    paymentMethod: { type: String, default: "card" },
    status: { type: String, default: "submitted" },
    fraudPrediction: { type: Number, default: 0 }, // 0 or 1
    fraudProbability: { type: Number, default: 0.0 }, // 0.0 - 1.0
  },
  { timestamps: true }
);

const order = new mongoose.model("Order",OrderSchema)
export default order;



