import { Router } from "express";
import Anthropic from "@anthropic-ai/sdk";
import prisma from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// POST /api/smart-pick
router.post("/", authenticateToken, async (req, res) => {
  try {
    // Get user taste profile
    const profile = await prisma.tasteProfile.findUnique({
      where: { userId: req.user.id },
    });

    // Get available products
    const products = await prisma.product.findMany({
      include: { brand: true, category: true },
      where: { inStock: true },
    });

    if (products.length === 0) {
      return res.json({ recommendations: [], reasoning: "No products available." });
    }

    const productList = products.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      brand: p.brand.name,
      category: p.category.name,
      tags: p.tags,
      sustainable: p.sustainable,
      rating: p.rating,
    }));

    const userPrefs = profile
      ? {
          values: profile.values,
          preferredCategories: profile.categories,
          priceRange: profile.priceRange,
          localZip: profile.localZip,
        }
      : { values: [], preferredCategories: [], priceRange: "mid", localZip: null };

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `You are a product recommendation engine for Pickcraft, a marketplace for independent and sustainable brands.

Given this user's taste profile:
${JSON.stringify(userPrefs, null, 2)}

And these available products:
${JSON.stringify(productList, null, 2)}

Select the top 6 products that best match this user's preferences. Consider their values (sustainability, local, etc.), preferred categories, and price range.

Respond with ONLY valid JSON in this exact format:
{
  "recommendations": ["product_id_1", "product_id_2", ...],
  "reasoning": "Brief explanation of why these products were selected."
}`,
        },
      ],
    });

    const responseText = message.content[0].text;

    let parsed;
    try {
      parsed = JSON.parse(responseText);
    } catch {
      // Fallback: return top-rated products
      const fallback = products
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 6)
        .map((p) => p.id);
      return res.json({
        recommendations: fallback,
        products: products.filter((p) => fallback.includes(p.id)),
        reasoning: "Showing top-rated picks.",
      });
    }

    const recommendedProducts = products.filter((p) =>
      parsed.recommendations.includes(p.id)
    );

    res.json({
      recommendations: parsed.recommendations,
      products: recommendedProducts,
      reasoning: parsed.reasoning,
    });
  } catch (err) {
    console.error("Smart Pick error:", err);

    // Fallback to top-rated products if AI fails
    try {
      const products = await prisma.product.findMany({
        include: { brand: true, category: true },
        where: { inStock: true },
        orderBy: { rating: "desc" },
        take: 6,
      });

      res.json({
        recommendations: products.map((p) => p.id),
        products,
        reasoning: "Showing top-rated picks.",
      });
    } catch (fallbackErr) {
      console.error(fallbackErr);
      res.status(500).json({ error: "Failed to generate recommendations" });
    }
  }
});

export default router;