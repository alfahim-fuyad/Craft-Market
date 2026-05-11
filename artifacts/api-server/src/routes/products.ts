import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  productsTable,
  productImagesTable,
  categoriesTable,
} from "@workspace/db";
import { eq, and, gte, lte, ilike, desc, asc, sql, isNull } from "drizzle-orm";
import {
  authenticate,
  requireAdmin,
  type AuthRequest,
} from "../middlewares/auth";

const router: IRouter = Router();

function formatProduct(p: typeof productsTable.$inferSelect, category: typeof categoriesTable.$inferSelect | null, primaryImage: string | null) {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: parseFloat(p.price),
    comparePrice: p.comparePrice ? parseFloat(p.comparePrice) : null,
    stock: p.stock,
    categoryId: p.categoryId,
    categoryName: category?.name ?? "Uncategorized",
    rating: parseFloat(p.rating),
    reviewCount: p.reviewCount,
    isFeatured: p.isFeatured,
    isTrending: p.isTrending,
    primaryImage,
    tags: (p.tags as string[]) ?? [],
    createdAt: p.createdAt.toISOString(),
  };
}

router.get("/products", async (req, res) => {
  try {
    const {
      categoryId,
      search,
      minPrice,
      maxPrice,
      sort,
      page = "1",
      limit = "12",
    } = req.query as Record<string, string>;

    const conditions = [];
    if (categoryId) conditions.push(eq(productsTable.categoryId, parseInt(categoryId)));
    if (search) conditions.push(ilike(productsTable.name, `%${search}%`));
    if (minPrice) conditions.push(gte(productsTable.price, minPrice));
    if (maxPrice) conditions.push(lte(productsTable.price, maxPrice));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    let orderBy;
    switch (sort) {
      case "price_asc":
        orderBy = asc(productsTable.price);
        break;
      case "price_desc":
        orderBy = desc(productsTable.price);
        break;
      case "popular":
        orderBy = desc(productsTable.reviewCount);
        break;
      case "rating":
        orderBy = desc(productsTable.rating);
        break;
      default:
        orderBy = desc(productsTable.createdAt);
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(productsTable)
      .where(whereClause);

    const products = await db
      .select()
      .from(productsTable)
      .where(whereClause)
      .orderBy(orderBy)
      .limit(limitNum)
      .offset(offset);

    const categories = await db.select().from(categoriesTable);
    const catMap = new Map(categories.map((c) => [c.id, c]));

    const primaryImages = await Promise.all(
      products.map(async (p) => {
        const [img] = await db
          .select()
          .from(productImagesTable)
          .where(and(eq(productImagesTable.productId, p.id), eq(productImagesTable.isPrimary, true)))
          .limit(1);
        if (!img) {
          const [firstImg] = await db
            .select()
            .from(productImagesTable)
            .where(eq(productImagesTable.productId, p.id))
            .limit(1);
          return firstImg?.url ?? null;
        }
        return img.url;
      })
    );

    res.json({
      products: products.map((p, i) =>
        formatProduct(p, catMap.get(p.categoryId) ?? null, primaryImages[i])
      ),
      total: count,
      page: pageNum,
      limit: limitNum,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products/featured", async (req, res) => {
  try {
    const products = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.isFeatured, true))
      .orderBy(desc(productsTable.createdAt))
      .limit(8);
    const categories = await db.select().from(categoriesTable);
    const catMap = new Map(categories.map((c) => [c.id, c]));
    const result = await Promise.all(
      products.map(async (p) => {
        const [img] = await db
          .select()
          .from(productImagesTable)
          .where(eq(productImagesTable.productId, p.id))
          .limit(1);
        return formatProduct(p, catMap.get(p.categoryId) ?? null, img?.url ?? null);
      })
    );
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products/trending", async (req, res) => {
  try {
    const products = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.isTrending, true))
      .orderBy(desc(productsTable.reviewCount))
      .limit(8);
    const categories = await db.select().from(categoriesTable);
    const catMap = new Map(categories.map((c) => [c.id, c]));
    const result = await Promise.all(
      products.map(async (p) => {
        const [img] = await db
          .select()
          .from(productImagesTable)
          .where(eq(productImagesTable.productId, p.id))
          .limit(1);
        return formatProduct(p, catMap.get(p.categoryId) ?? null, img?.url ?? null);
      })
    );
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const raw = req.params.id;
    const id = parseInt(raw);
    const [p] = await db
      .select()
      .from(productsTable)
      .where(isNaN(id) ? eq(productsTable.slug, raw) : eq(productsTable.id, id))
      .limit(1);
    if (!p) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    const [cat] = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.id, p.categoryId))
      .limit(1);
    const images = await db
      .select()
      .from(productImagesTable)
      .where(eq(productImagesTable.productId, p.id))
      .orderBy(desc(productImagesTable.isPrimary));
    res.json({
      ...formatProduct(p, cat ?? null, images.find((i) => i.isPrimary)?.url ?? images[0]?.url ?? null),
      images: images.map((img) => ({
        id: img.id,
        url: img.url,
        isPrimary: img.isPrimary,
        altText: img.altText,
      })),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/products", authenticate, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { name, slug, description, price, comparePrice, stock, categoryId, isFeatured, isTrending, tags, images } = req.body;
    if (!name || !slug || !price || !categoryId) {
      res.status(400).json({ error: "name, slug, price, categoryId are required" });
      return;
    }
    const [p] = await db
      .insert(productsTable)
      .values({
        name,
        slug,
        description,
        price: String(price),
        comparePrice: comparePrice ? String(comparePrice) : undefined,
        stock: stock ?? 0,
        categoryId,
        isFeatured: isFeatured ?? false,
        isTrending: isTrending ?? false,
        tags: tags ?? [],
      })
      .returning();
    if (images && Array.isArray(images)) {
      for (let i = 0; i < images.length; i++) {
        await db.insert(productImagesTable).values({
          productId: p.id,
          url: images[i],
          isPrimary: i === 0,
        });
      }
    }
    await db
      .update(categoriesTable)
      .set({ productCount: sql`${categoriesTable.productCount} + 1` })
      .where(eq(categoriesTable.id, categoryId));
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, categoryId)).limit(1);
    res.status(201).json(formatProduct(p, cat ?? null, images?.[0] ?? null));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/products/:id", authenticate, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, description, price, comparePrice, stock, categoryId, isFeatured, isTrending, tags } = req.body;
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = String(price);
    if (comparePrice !== undefined) updates.comparePrice = String(comparePrice);
    if (stock !== undefined) updates.stock = stock;
    if (categoryId !== undefined) updates.categoryId = categoryId;
    if (isFeatured !== undefined) updates.isFeatured = isFeatured;
    if (isTrending !== undefined) updates.isTrending = isTrending;
    if (tags !== undefined) updates.tags = tags;
    const [p] = await db.update(productsTable).set(updates).where(eq(productsTable.id, id)).returning();
    if (!p) { res.status(404).json({ error: "Product not found" }); return; }
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, p.categoryId)).limit(1);
    const [img] = await db.select().from(productImagesTable).where(eq(productImagesTable.productId, p.id)).limit(1);
    res.json(formatProduct(p, cat ?? null, img?.url ?? null));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/products/:id", authenticate, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(productsTable).where(eq(productsTable.id, id));
    res.json({ message: "Product deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
