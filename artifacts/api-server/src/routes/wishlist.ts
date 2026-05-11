import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { wishlistsTable, productsTable, productImagesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authenticate, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/wishlist", authenticate, async (req: AuthRequest, res) => {
  try {
    const items = await db
      .select()
      .from(wishlistsTable)
      .where(eq(wishlistsTable.userId, req.userId!));
    const result = await Promise.all(
      items.map(async (item) => {
        const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId)).limit(1);
        const [img] = await db.select().from(productImagesTable).where(eq(productImagesTable.productId, item.productId)).limit(1);
        return {
          id: item.id,
          productId: item.productId,
          productName: product?.name ?? "Unknown",
          productImage: img?.url ?? null,
          price: product ? parseFloat(product.price) : 0,
          addedAt: item.addedAt.toISOString(),
        };
      })
    );
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/wishlist/:productId", authenticate, async (req: AuthRequest, res) => {
  try {
    const productId = parseInt(req.params.productId);
    const [existing] = await db.select().from(wishlistsTable)
      .where(and(eq(wishlistsTable.userId, req.userId!), eq(wishlistsTable.productId, productId)))
      .limit(1);
    if (existing) { res.json({ id: existing.id, productId, productName: "", productImage: null, price: 0, addedAt: existing.addedAt.toISOString() }); return; }
    const [item] = await db.insert(wishlistsTable).values({ userId: req.userId!, productId }).returning();
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId)).limit(1);
    const [img] = await db.select().from(productImagesTable).where(eq(productImagesTable.productId, productId)).limit(1);
    res.json({
      id: item.id,
      productId: item.productId,
      productName: product?.name ?? "Unknown",
      productImage: img?.url ?? null,
      price: product ? parseFloat(product.price) : 0,
      addedAt: item.addedAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/wishlist/:productId", authenticate, async (req: AuthRequest, res) => {
  try {
    const productId = parseInt(req.params.productId);
    await db.delete(wishlistsTable)
      .where(and(eq(wishlistsTable.userId, req.userId!), eq(wishlistsTable.productId, productId)));
    res.json({ message: "Removed from wishlist" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
