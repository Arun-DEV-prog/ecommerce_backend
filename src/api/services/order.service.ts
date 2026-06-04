import { pool } from "../../config/db";
import type { Order, CreateOrderDTO, UpdateOrderDTO, OrderItem } from "../../types";

class OrderService {
  // Create a new order with items
  async createOrder(customerId: number, items: Array<{ product_id: number; quantity: number }>) {
    const client = await pool.connect();///
    try {
      await client.query('BEGIN');

      // Calculate total amount
      let totalAmount = 0;
      const orderItems: any[] = [];

      for (const item of items) {
        const productResult = await client.query(
          'SELECT id, price, stock FROM products WHERE id = $1',
          [item.product_id]
        );

        if (productResult.rows.length === 0) {
          throw new Error(`Product with id ${item.product_id} not found`);
        }

        const product = productResult.rows[0];

        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for product ${item.product_id}`);
        }

        totalAmount += product.price * item.quantity;
        orderItems.push({
          product_id: item.product_id,
          quantity: item.quantity,
          price: product.price,
        });
      }

      // Create order
      const orderResult = await client.query(
        'INSERT INTO orders (customer_id, total_amount, status) VALUES ($1, $2, $3) RETURNING *',
        [customerId, totalAmount, 'pending']
      );

      const order = orderResult.rows[0];

      // Insert order items and update stock
      for (const item of orderItems) {
        await client.query(
          'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
          [order.id, item.product_id, item.quantity, item.price]
        );

        // Update product stock
        await client.query(
          'UPDATE products SET stock = stock - $1 WHERE id = $2',
          [item.quantity, item.product_id]
        );
      }

      await client.query('COMMIT');
      return order;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Get all orders (optionally filtered by customer)
  async getAllOrders(customerId?: number, page: number = 1, limit: number = 10) {
    let query = 'SELECT * FROM orders';
    const params: any[] = [];

    if (customerId) {
      query += ' WHERE customer_id = $1';
      params.push(customerId);
      params.push((page - 1) * limit);
      params.push(limit);
      query += ' ORDER BY created_at DESC OFFSET $2 LIMIT $3';
    } else {
      params.push((page - 1) * limit);
      params.push(limit);
      query += ' ORDER BY created_at DESC OFFSET $1 LIMIT $2';
    }

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM orders';
    if (customerId) {
      countQuery += ' WHERE customer_id = $1';
      const countResult = await pool.query(countQuery, [customerId]);
      return {
        orders: result.rows,
        total: parseInt(countResult.rows[0].count),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].count) / limit),
      };
    } else {
      const countResult = await pool.query(countQuery);
      return {
        orders: result.rows,
        total: parseInt(countResult.rows[0].count),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].count) / limit),
      };
    }
  }

  // Get single order with items
  async getOrderById(orderId: number) {
    const orderResult = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);

    if (orderResult.rows.length === 0) {
      return null;
    }

    const order = orderResult.rows[0];

    // Get order items with product details
    const itemsResult = await pool.query(
      `SELECT oi.*, p.name, p.description, p.price as current_price
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = $1`,
      [orderId]
    );

    return {
      ...order,
      items: itemsResult.rows,
    };
  }

  // Update order status
  async updateOrderStatus(orderId: number, status: string) {
    const result = await pool.query(
      'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, orderId]
    );

    return result.rows[0] || null;
  }

  // Cancel order (refund stock)
  async cancelOrder(orderId: number) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Get order items
      const itemsResult = await client.query(
        'SELECT * FROM order_items WHERE order_id = $1',
        [orderId]
      );

      // Refund stock for each item
      for (const item of itemsResult.rows) {
        await client.query(
          'UPDATE products SET stock = stock + $1 WHERE id = $2',
          [item.quantity, item.product_id]
        );
      }

      // Update order status to cancelled
      const result = await client.query(
        'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
        ['cancelled', orderId]
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Delete order
  async deleteOrder(orderId: number) {
    // First delete order items
    await pool.query('DELETE FROM order_items WHERE order_id = $1', [orderId]);

    // Then delete order
    const result = await pool.query('DELETE FROM orders WHERE id = $1 RETURNING *', [orderId]);

    return result.rows[0] || null;
  }
}

export default new OrderService();
