import { Router } from "express";
import prisma from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

// GET /api/taste-profile
router.get("/", authenticateToken, async (req, res) => {
  try {
    let profile = await prisma.tasteProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!profile) {
      profile = await prisma.tasteProfile.create({
        data: { userId: req.user.id },
      });
    }

    res.json(profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch taste profile" });
  }
});

// PUT /api/taste-profile
router.put("/", authenticateToken, async (req, res) => {
  try {
    const { values, categories, priceRange, localZip } = req.body;

    const profile = await prisma.tasteProfile.upsert({
      where: { userId: req.user.id },
      update: {
        ...(values !== undefined && { values }),
        ...(categories !== undefined && { categories }),
        ...(priceRange !== undefined && { priceRange }),
        ...(localZip !== undefined && { localZip }),
      },
      create: {
        userId: req.user.id,
        values: values || [],
        categories: categories || [],
        priceRange: priceRange || "mid",
        localZip: localZip || null,
      },
    });

    res.json(profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update taste profile" });
  }
});

export default router;