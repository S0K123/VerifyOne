import { validateOrder } from "../middleware/validation.js";
import Order from "../models/Order.js";
import FraudCheck from "../utils/FraudCheck.js";

export const createOrder = async (req, res) => {
  try {
    const data = req.body;
    const fraudResult = FraudCheck(data);
    const newOrder = await Order.create({
      ...data,
      fraudStatus: fraudResult.status,   // e.g. "clean" or "suspicious"
      fraudScore: fraudResult.score      // for ML-like logic
    });

    return res.status(201).json({
      message: "Order created successfully",
      order: newOrder
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Server error while creating order"
    });
  }
};

/*/export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByIdAndDelete(id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.status(200).json({
      message: "Order deleted successfully",
      deletedOrder: order,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error deleting order",
    });
  }
};/*/

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find();

    res.status(200).json({
      message: "Fetched all orders",
      orders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching orders" });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ message: "Order not found" });

    res.status(200).json({ order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching order" });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true } 
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json({
      message: "Order updated successfully",
      order: updatedOrder,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Error updating order",
    });
  }
};



