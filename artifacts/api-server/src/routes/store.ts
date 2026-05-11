import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  productsTable,
  ordersTable,
  usersTable,
  categoriesTable,
  activityTable,
} from "@workspace/db";
import { count, sum, sql } from "drizzle-orm";
import { authenticate, requireAdmin, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/store/stats", authenticate, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const [productCount] = await db.select({ count: count() }).from(productsTable);
    const [orderCount] = await db.select({ count: count() }).from(ordersTable);
    const [revenue] = await db.select({ total: sum(ordersTable.total) }).from(ordersTable);
    const [customerCount] = await db.select({ count: count() }).from(usersTable);
    const [pendingCount] = await db
      .select({ count: count() })
      .from(ordersTable)
      .where(sql`${ordersTable.status} = 'pending'`);

    const categories = await db.select().from(categoriesTable);
    const categoryBreakdown = await Promise.all(
      categories.map(async (cat) => {
        const [prod] = await db.select({ count: count() }).from(productsTable)
          .where(sql`${productsTable.categoryId} = ${cat.id}`);
        return { categoryName: cat.name, count: Number(prod.count) };
      })
    );

    const [recentCount] = await db
      .select({ count: count() })
      .from(ordersTable)
      .where(sql`${ordersTable.createdAt} > NOW() - INTERVAL '7 days'`);

    res.json({
      totalProducts: Number(productCount.count),
      totalOrders: Number(orderCount.count),
      totalRevenue: parseFloat(String(revenue.total ?? 0)),
      totalCustomers: Number(customerCount.count),
      pendingOrders: Number(pendingCount.count),
      recentOrdersCount: Number(recentCount.count),
      categoryBreakdown,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/store/activity", authenticate, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const activity = await db
      .select()
      .from(activityTable)
      .orderBy(sql`${activityTable.createdAt} DESC`)
      .limit(20);
    res.json(
      activity.map((a) => ({
        id: a.id,
        type: a.type,
        description: a.description,
        createdAt: a.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
