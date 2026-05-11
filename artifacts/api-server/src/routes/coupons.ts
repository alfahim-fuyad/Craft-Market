import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { couponsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authenticate, requireAdmin, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

function formatCoupon(c: typeof couponsTable.$inferSelect) {
  return {
    id: c.id,
    code: c.code,
    discountType: c.discountType,
    discountValue: parseFloat(c.discountValue),
    minOrderAmount: c.minOrderAmount ? parseFloat(c.minOrderAmount) : null,
    maxUses: c.maxUses,
    usageCount: c.usageCount,
    isActive: c.isActive,
    expiresAt: c.expiresAt?.toISOString() ?? null,
  };
}

router.get("/coupons", authenticate, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const coupons = await db.select().from(couponsTable);
    res.json(coupons.map(formatCoupon));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/coupons", authenticate, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { code, discountType, discountValue, minOrderAmount, maxUses, isActive, expiresAt } = req.body;
    if (!code || !discountType || discountValue === undefined) {
      res.status(400).json({ error: "code, discountType, discountValue are required" });
      return;
    }
    const [coupon] = await db.insert(couponsTable).values({
      code: code.toUpperCase(),
      discountType,
      discountValue: String(discountValue),
      minOrderAmount: minOrderAmount ? String(minOrderAmount) : undefined,
      maxUses,
      isActive: isActive ?? true,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
    }).returning();
    res.status(201).json(formatCoupon(coupon));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/coupons/validate/:code", async (req, res) => {
  try {
    const code = req.params.code.toUpperCase();
    const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, code)).limit(1);
    if (!coupon || !coupon.isActive) {
      res.status(404).json({ error: "Invalid or expired coupon" });
      return;
    }
    if (coupon.expiresAt && new Date() > coupon.expiresAt) {
      res.status(400).json({ error: "Coupon has expired" });
      return;
    }
    if (coupon.maxUses && coupon.usageCount >= coupon.maxUses) {
      res.status(400).json({ error: "Coupon usage limit reached" });
      return;
    }
    res.json(formatCoupon(coupon));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
