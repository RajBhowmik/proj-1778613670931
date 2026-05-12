import { Router } from "express";
import prisma from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

// GET /api/collections
router.get("/", authenticateToken, async (req, res) => {
  try {
    const collections = await prisma.collection.findMany({
      where: { userId: req.user.id },
      include: {
        items: { include: { product: { include: { brand: true } } }, take: 4 },
        _count: { select: { items: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(collections);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch collections" });
  }
});

// POST /api/collections
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Name is required" });
    }

    const collection = await prisma.collection.create({
      data: {
        userId: req.user.id,
        name,
        description: description || null,
        isPublic: isPublic || false,
      },
    });

    res.status(201).json(collection);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create collection" });
  }
});

// GET /api/collections/:id
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const collection = await prisma.collection.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        items: { include: { product: { include: { brand: true, category: true } } } },
      },
    });

    if (!collection) {
      return res.status(404).json({ error: "Collection not found" });
    }

    res.json(collection);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch collection" });
  }
});

// PUT /api/collections/:id
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;

    const existing = await prisma.collection.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!existing) {
      return res.status(404).json({ error: "Collection not found" });
    }

    const collection = await prisma.collection.update({
      where: { id: req.params.id, userId: req.user.id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(isPublic !== undefined && { isPublic }),
      },
    });

    res.json(collection);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update collection" });
  }
});

// DELETE /api/collections/:id
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const existing = await prisma.collection.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!existing) {
      return res.status(404).json({ error: "Collection not found" });
    }

    await prisma.collection.delete({ where: { id: req.params.id, userId: req.user.id } });

    res.json({ message: "Collection deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete collection" });
  }
});

// POST /api/collections/:id/items
router.post("/:id/items", authenticateToken, async (req, res) => {
  try {
    const { productId } = req.body;

    const collection = await prisma.collection.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!collection) {
      return res.status(404).json({ error: "Collection not found" });
    }

    const item = await prisma.collectionItem.create({
      data: {
        collectionId: req.params.id,
        productId,
      },
      include: { product: { include: { brand: true } } },
    });

    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add item" });
  }
});

// DELETE /api/collections/:id/items/:itemId
router.delete("/:id/items/:itemId", authenticateToken, async (req, res) => {
  try {
    const collection = await prisma.collection.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!collection) {
      return res.status(404).json({ error: "Collection not found" });
    }

    await prisma.collectionItem.delete({ where: { id: req.params.itemId, userId: req.user.id } });

    res.json({ message: "Item removed" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to remove item" });
  }
});

export default router;