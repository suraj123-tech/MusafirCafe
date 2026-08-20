import express from "express";
import db from "../app/database.js";

const router = express.Router();

/* =========================
   GET USER ORDERS
========================= */

router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const [orders] = await db.query(
      `
      SELECT *
      FROM orders
      WHERE user_id = ?
      ORDER BY created_at DESC
      `,
      [userId]
    );

    const currentOrders = orders.filter(
      (order) =>
        order.status !== "completed" &&
        order.status !== "cancelled"
    );

    const previousOrders = orders.filter(
      (order) =>
        order.status === "completed" ||
        order.status === "cancelled"
    );

    res.json({
      success: true,
      currentOrders,
      previousOrders,
    });

  } catch (error) {
    console.error("Order fetch error:", error);

    res.status(500).json({
      success: false,
      message: "Orders fetch failed",
    });
  }
});

export default router;