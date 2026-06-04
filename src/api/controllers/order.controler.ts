import type { Request, Response } from "express";
import orderService from "../services/order.service";
import { sendResponse } from "../../utlis/sendResponse";

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { customerId, items } = req.body;

    // Validation
    if (!customerId || !items || !Array.isArray(items) || items.length === 0) {
      return sendResponse(
        res,
        {
          message: "Customer ID and items array are required",
          error: true,
        },
        400
      );
    }

    // Validate items structure
    for (const item of items) {
      if (!item.product_id || !item.quantity) {
        return sendResponse(
          res,
          {
            message: "Each item must have product_id and quantity",
            error: true,
          },
          400
        );
      }
    }

    const order = await orderService.createOrder(customerId, items);

    sendResponse(
      res,
      {
        message: "Order created successfully",
        data: order,
      },
      201
    );
  } catch (error: any) {
    sendResponse(
      res,
      {
        message: error.message || "Error creating order",
        error: true,
      },
      400
    );
  }
};

export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const customerId = req.query.customerId ? parseInt(req.query.customerId as string) : undefined;
    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

    const result = await orderService.getAllOrders(customerId, page, limit);

    sendResponse(
      res,
      {
        message: "Orders retrieved successfully",
        data: result.orders,
        meta: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      },
      200
    );
  } catch (error: any) {
    sendResponse(
      res,
      {
        message: error.message || "Error fetching orders",
        error: true,
      },
      400
    );
  }
};

export const getOrderById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const order = await orderService.getOrderById(parseInt(id));

    if (!order) {
      return sendResponse(
        res,
        {
          message: "Order not found",
          error: true,
        },
        404
      );
    }

    sendResponse(
      res,
      {
        message: "Order retrieved successfully",
        data: order,
      },
      200
    );
  } catch (error: any) {
    sendResponse(
      res,
      {
        message: error.message || "Error fetching order",
        error: true,
      },
      400
    );
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return sendResponse(
        res,
        {
          message: "Status is required",
          error: true,
        },
        400
      );
    }

    const validStatuses = ["pending", "processing", "completed", "cancelled"];
    if (!validStatuses.includes(status)) {
      return sendResponse(
        res,
        {
          message: `Status must be one of: ${validStatuses.join(", ")}`,
          error: true,
        },
        400
      );
    }

    const order = await orderService.updateOrderStatus(parseInt(id), status);

    if (!order) {
      return sendResponse(
        res,
        {
          message: "Order not found",
          error: true,
        },
        404
      );
    }

    sendResponse(
      res,
      {
        message: "Order status updated successfully",
        data: order,
      },
      200
    );
  } catch (error: any) {
    sendResponse(
      res,
      {
        message: error.message || "Error updating order status",
        error: true,
      },
      400
    );
  }
};

export const cancelOrder = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const order = await orderService.cancelOrder(parseInt(id));

    sendResponse(
      res,
      {
        message: "Order cancelled successfully",
        data: order,
      },
      200
    );
  } catch (error: any) {
    sendResponse(
      res,
      {
        message: error.message || "Error cancelling order",
        error: true,
      },
      400
    );
  }
};

export const deleteOrder = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const order = await orderService.deleteOrder(parseInt(id));

    if (!order) {
      return sendResponse(
        res,
        {
          message: "Order not found",
          error: true,
        },
        404
      );
    }

    sendResponse(
      res,
      {
        message: "Order deleted successfully",
        data: order,
      },
      200
    );
  } catch (error: any) {
    sendResponse(
      res,
      {
        message: error.message || "Error deleting order",
        error: true,
      },
      400
    );
  }
};
