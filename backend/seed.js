import "dotenv/config";
import prisma from "./config/db.js";

async function seed() {
  console.log("Seeding database...");

  // Categories
  const categories = await Promise.all([
    prisma.category.upsert({ where: { slug: "home-goods" }, update: {}, create: { name: "Home Goods", slug: "home-goods", iconName: "Home" } }),
    prisma.category.upsert({ where: { slug: "food-drink" }, update: {}, create: { name: "Food & Drink", slug: "food-drink", iconName: "Coffee" } }),
    prisma.category.upsert({ where: { slug: "personal-care" }, update: {}, create: { name: "Personal Care", slug: "personal-care", iconName: "Heart" } }),
    prisma.category.upsert({ where: { slug: "clothing" }, update: {}, create: { name: "Clothing", slug: "clothing", iconName: "Shirt" } }),
    prisma.category.upsert({ where: { slug: "accessories" }, update: {}, create: { name: "Accessories", slug: "accessories", iconName: "Watch" } }),
    prisma.category.upsert({ where: { slug: "stationery" }, update: {}, create: { name: "Stationery", slug: "stationery", iconName: "PenTool" } }),
  ]);

  // Brands
  const brands = await Promise.all([
    prisma.brand.create({ data: { name: "Terracotta Studio", description: "Handcrafted ceramics from local artisans.", sustainable: true, localRegion: "Pacific Northwest", website: "https://terracotta.example.com" } }),
    prisma.brand.create({ data: { name: "Verdant Goods", description: "Zero-waste essentials for everyday life.", sustainable: true, localRegion: "Northeast", website: "https://verdant.example.com" } }),
    prisma.brand.create({ data: { name: "Solstice Roasters", description: "Single-origin, direct-trade coffee.", sustainable: true, localRegion: "Midwest", website: "https://solstice.example.com" } }),
    prisma.brand.create({ data: { name: "Nomad Thread", description: "Ethically made travel-ready clothing.", sustainable: true, website: "https://nomadthread.example.com" } }),
    prisma.brand.create({ data: { name: "Inkwell Press", description: "Thoughtful stationery for focused minds.", sustainable: false, website: "https://inkwell.example.com" } }),
    prisma.brand.create({ data: { name: "Dusk & Bloom", description: "Plant-based skincare. Small batch.", sustainable: true, localRegion: "Southeast", website: "https://duskbloom.example.com" } }),
  ]);

  // Products
  const products = [
    { name: "Speckled Mug Set", description: "Set of 4 hand-thrown ceramic mugs with unique glaze patterns.", price: 48.00, imageUrl: "https://picsum.photos/seed/mug-set/800/800", brandId: brands[0].id, categoryId: categories[0].id, tags: ["ceramic", "handmade", "kitchen"], sustainable: true, rating: 4.8 },
    { name: "Bamboo Utensil Kit", description: "Portable bamboo cutlery set with canvas roll case.", price: 24.00, imageUrl: "https://picsum.photos/seed/bamboo-kit/800/800", brandId: brands[1].id, categoryId: categories[0].id, tags: ["bamboo", "zero-waste", "travel"], sustainable: true, rating: 4.6 },
    { name: "Ethiopian Yirgacheffe 12oz", description: "Bright, floral single-origin. Washed process. Medium roast.", price: 19.50, imageUrl: "https://picsum.photos/seed/coffee-eth/800/800", brandId: brands[2].id, categoryId: categories[1].id, tags: ["coffee", "single-origin", "direct-trade"], sustainable: true, rating: 4.9 },
    { name: "Merino Wool Beanie", description: "Lightweight merino beanie. Naturally temperature-regulating.", price: 38.00, imageUrl: "https://picsum.photos/seed/merino-beanie/800/800", brandId: brands[3].id, categoryId: categories[3].id, tags: ["merino", "winter", "ethical"], sustainable: true, rating: 4.7 },
    { name: "Dot Grid Notebook A5", description: "160gsm paper. Lay-flat binding. Numbered pages.", price: 22.00, imageUrl: "https://picsum.photos/seed/notebook-a5/800/800", brandId: brands[4].id, categoryId: categories[5].id, tags: ["notebook", "dot-grid", "writing"], sustainable: false, rating: 4.5 },
    { name: "Rosehip Face Serum", description: "Cold-pressed rosehip oil with vitamin C. 30ml dropper.", price: 34.00, imageUrl: "https://picsum.photos/seed/face-serum/800/800", brandId: brands[5].id, categoryId: categories[2].id, tags: ["skincare", "plant-based", "vitamin-c"], sustainable: true, rating: 4.8 },
    { name: "Stoneware Planter", description: "Minimalist stoneware planter with drainage saucer.", price: 36.00, imageUrl: "https://picsum.photos/seed/planter/800/800", brandId: brands[0].id, categoryId: categories[0].id, tags: ["planter", "ceramic", "home"], sustainable: true, rating: 4.4 },
    { name: "Beeswax Wrap Set", description: "Reusable food wraps. Pack of 3 sizes. Organic cotton.", price: 18.00, imageUrl: "https://picsum.photos/seed/beeswax/800/800", brandId: brands[1].id, categoryId: categories[0].id, tags: ["beeswax", "zero-waste", "kitchen"], sustainable: true, rating: 4.3 },
    { name: "Colombia Huila 12oz", description: "Chocolate, caramel, citrus notes. Direct trade. Dark roast.", price: 18.00, imageUrl: "https://picsum.photos/seed/coffee-col/800/800", brandId: brands[2].id, categoryId: categories[1].id, tags: ["coffee", "single-origin", "dark-roast"], sustainable: true, rating: 4.7 },
    { name: "Linen Travel Shirt", description: "Wrinkle-resistant linen-cotton blend. Relaxed fit.", price: 72.00, imageUrl: "https://picsum.photos/seed/linen-shirt/800/800", brandId: brands[3].id, categoryId: categories[3].id, tags: ["linen", "travel", "ethical"], sustainable: true, rating: 4.6 },
    { name: "Fountain Pen — Midnight", description: "Brass body, fine nib. Includes converter for bottled ink.", price: 58.00, imageUrl: "https://picsum.photos/seed/fountain-pen/800/800", brandId: brands[4].id, categoryId: categories[5].id, tags: ["pen", "brass", "writing"], sustainable: false, rating: 4.9 },
    { name: "Lavender Body Butter", description: "Whipped shea and lavender essential oil. 200ml jar.", price: 28.00, imageUrl: "https://picsum.photos/seed/body-butter/800/800", brandId: brands[5].id, categoryId: categories[2].id, tags: ["skincare", "lavender", "shea"], sustainable: true, rating: 4.5 },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  console.log(`Seeded ${categories.length} categories, ${brands.length} brands, ${products.length} products.`);
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());