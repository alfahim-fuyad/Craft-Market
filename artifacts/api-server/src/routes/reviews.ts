import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { reviewsTable, usersTable, productsTable } from "@workspace/db";
import { eq, avg, count, sql } from "drizzle-orm";
import { authenticate, type AuthRequest } from "../middlewares/auth";
import { activityTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/products/:productId/reviews", async (req, res) => {
  try {
    const productId = parseInt(req.params.productId);
    const reviews = await db
      .select()
      .from(reviewsTable)
      .where(eq(reviewsTable.productId, productId));
    const result = await Promise.all(
      reviews.map(async (r) => {
        const [user] = await db.select().from(usersTable).where(eq(usersTable.id, r.userId)).limit(1);
        return {
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          userName: user?.name ?? "Anonymous",
          userAvatar: user?.avatar ?? null,
          createdAt: r.createdAt.toISOString(),
        };
      })
    );
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/products/:productId/reviews", authenticate, async (req: AuthRequest, res) => {
  try {
    const productId = parseInt(req.params.productId);
    const { rating, comment } = req.body;
    if (!rating || !comment) { res.status(400).json({ error: "Rating and comment are required" }); return; }
    const [review] = await db.insert(reviewsTable).values({
      productId,
      userId: req.userId!,
      rating: parseInt(String(rating)),
      comment,
    }).returning();

    const [stats] = await db.select({
      avg: avg(reviewsTable.rating),
      count: count(reviewsTable.id),
    }).from(reviewsTable).where(eq(reviewsTable.productId, productId));

    await db.update(productsTable).set({
      rating: String(parseFloat(String(stats.avg ?? 0)).toFixed(2)),
      reviewCount: Number(stats.count),
    }).where(eq(productsTable.id, productId));

    await db.insert(activityTable).values({
      type: "review_added",
      description: `New ${rating}-star review on product #${productId}`,
    });

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
    res.status(201).json({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      userName: user?.name ?? "Anonymous",
      userAvatar: user?.avatar ?? null,
      createdAt: review.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
