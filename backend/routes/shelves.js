import { Router } from "express";
import prisma from "../config/db.js";
import { authenticateToken, optionalAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/shelves — public shelves or user's own
router.get("/", optionalAuth, async (req, res) => {
  try {
    const where = req.user
      ? { OR: [{ userId: req.user.id }, { isPublic: true }] }
      : { isPublic: true };

    const shelves = await prisma.shelf.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        items: { include: { product: { include: { brand: true } } }, take: 4 },
        _count: { select: { items: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(shelves);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch shelves" });
  }
});

// POST /api/shelves
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Name is required" });
    }

    const shelf = await prisma.shelf.create({
      data: {
        userId: req.user.id,
        name,
        description: description || null,
        isPublic: isPublic !== undefined ? isPublic : true,
      },
    });

    res.status(201).json(shelf);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create shelf" });
  }
});

// GET /api/shelves/:id
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const shelf = await prisma.shelf.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        items: { include: { product: { include: { brand: true, category: true } } } },
      },
    });

    if (!shelf) {
      return res.status(404).json({ error: "Shelf not found" });
    }

    // Check access
    if (!shelf.isPublic && (!req.user || req.user.id !== shelf.userId)) {
      return res.status(403).json({ error: "This shelf is private" });
    }

    res.json(shelf);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch shelf" });
  }
});

// PUT /api/shelves/:id
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;

    const existing = await prisma.shelf.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!existing) {
      return res.status(404).json({ error: "Shelf not found" });
    }

    const shelf = await prisma.shelf.update({
      where: { id: req.params.id, userId: req.user.id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(isPublic !== undefined && { isPublic }),
      },
    });

    res.json(shelf);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update shelf" });
  }
});

// DELETE /api/shelves/:id
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const existing = await prisma.shelf.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!existing) {
      return res.status(404).json({ error: "Shelf not found" });
    }

    await prisma.shelf.delete({ where: { id: req.params.id, userId: req.user.id } });

    res.json({ message: "Shelf deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete shelf" });
  }
});

// POST /api/shelves/:id/items
router.post("/:id/items", authenticateToken, async (req, res) => {
  try {
    const { productId, note } = req.body;

    const shelf = await prisma.shelf.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!shelf) {
      return res.status(404).json({ error: "Shelf not found" });
    }

    const item = await prisma.shelfItem.create({
      data: {
        shelfId: req.params.id,
        productId,
        note: note || null,
      },
      include: { product: { include: { brand: true } } },
    });

    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add item to shelf" });
  }
});

// DELETE /api/shelves/:id/items/:itemId
router.delete("/:id/items/:itemId", authenticateToken, async (req, res) => {
  try {
    const shelf = await prisma.shelf.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!shelf) {
      return res.status(404).json({ error: "Shelf not found" });
    }

    await prisma.shelfItem.delete({ where: { id: req.params.itemId, userId: req.user.id } });

    res.json({ message: "Item removed from shelf" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to remove item" });
  }
});

export default router;