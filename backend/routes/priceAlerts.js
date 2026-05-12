import { Router } from "express";
import prisma from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

// GET /api/price-alerts
router.get("/", authenticateToken, async (req, res) => {
  try {
    const alerts = await prisma.priceAlert.findMany({
      where: { userId: req.user.id },
      include: { product: { include: { brand: true } } },
      orderBy: { createdAt: "desc" },
    });

    res.json(alerts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch price alerts" });
  }
});

// POST /api/price-alerts
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { productId, targetPrice } = req.body;

    if (!productId || targetPrice === undefined) {
      return res.status(400).json({ error: "productId and targetPrice are required" });
    }

    const alert = await prisma.priceAlert.create({
      data: {
        userId: req.user.id,
        productId,
        targetPrice: parseFloat(targetPrice),
      },
      include: { product: { include: { brand: true } } },
    });

    res.status(201).json(alert);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create price alert" });
  }
});

// DELETE /api/price-alerts/:id
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const existing = await prisma.priceAlert.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!existing) {
      return res.status(404).json({ error: "Price alert not found" });
    }

    await prisma.priceAlert.delete({ where: { id: req.params.id, userId: req.user.id } });

    res.json({ message: "Price alert deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete price alert" });
  }
});

export default router;