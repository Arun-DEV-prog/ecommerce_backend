import { Router } from "express";
import {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  deleteOrder,
} from "../controllers/order.controler";

const router = Router();

// Create order
router.post("/", createOrder);

// Get all orders
router.get("/", getAllOrders);

// Get single order
router.get("/:id", getOrderById);

// Update order status
router.put("/:id/status", updateOrderStatus);

// Cancel order
router.patch("/:id/cancel", cancelOrder);

// Delete order
router.delete("/:id", deleteOrder);

export default router;