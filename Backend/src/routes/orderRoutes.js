import {Router} from "express";
const router = Router();

import {
  createOrder,
  getAllOrders,
  getOrderById,
  //deleteOrder,
  updateOrder
} from "../controllers/orderController.js";
import { validateOrder } from "../middleware/validation.js";

router.post('/order',validateOrder,createOrder);
router.put("/order/:id", updateOrder);
router.get('/orders',getAllOrders);
router.get('/order/:id',getOrderById);
//router.delete('/order/:id',deleteOrder);
export default router;

