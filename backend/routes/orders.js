import { Router } from "express";
import prisma from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

// GET /api/orders
router.get("/", authenticateToken, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: {
        items: { include: { product: { include: { brand: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// POST /api/orders
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Items array is required" });
    }

    // Fetch product prices
    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const priceMap = {};
    for (const p of products) {
      priceMap[p.id] = p.price;
    }

    let total = 0;
    const orderItems = items.map((item) => {
      const price = priceMap[item.productId] || 0;
      const quantity = item.quantity || 1;
      total += price * quantity;
      return {
        productId: item.productId,
        quantity,
        price,
      };
    });

    const order = await prisma.order.create({
      data: {
        userId: req.user.id,
        total,
        status: "confirmed",
        items: { create: orderItems },
      },
      include: {
        items: { include: { product: { include: { brand: true } } } },
      },
    });

    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create order" });
  }
});

// GET /api/orders/:id
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        items: { include: { product: { include: { brand: true, category: true } } } },
      },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch order" });
  }
});

// POST /api/orders/:id/reorder
router.post("/:id/reorder", authenticateToken, async (req, res) => {
  try {
    const originalOrder = await prisma.order.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { items: true },
    });

    if (!originalOrder) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Fetch current prices
    const productIds = originalOrder.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const priceMap = {};
    for (const p of products) {
      priceMap[p.id] = p.price;
    }

    let total = 0;
    const orderItems = originalOrder.items.map((item) => {
      const price = priceMap[item.productId] || item.price;
      total += price * item.quantity;
      return {
        productId: item.productId,
        quantity: item.quantity,
        price,
      };
    });

    const newOrder = await prisma.order.create({
      data: {
        userId: req.user.id,
        total,
        status: "confirmed",
        items: { create: orderItems },
      },
      include: {
        items: { include: { product: { include: { brand: true } } } },
      },
    });

    res.status(201).json(newOrder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to reorder" });
  }
});

export default router;