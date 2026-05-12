import { Router } from "express";
import prisma from "../config/db.js";

const router = Router();

// GET /api/brands
router.get("/", async (req, res) => {
  try {
    const brands = await prisma.brand.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    });

    res.json(brands);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch brands" });
  }
});

// GET /api/brands/:id
router.get("/:id", async (req, res) => {
  try {
    const brand = await prisma.brand.findUnique({
      where: { id: req.params.id },
      include: { products: { include: { category: true } } },
    });

    if (!brand) {
      return res.status(404).json({ error: "Brand not found" });
    }

    res.json(brand);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch brand" });
  }
});

export default router;