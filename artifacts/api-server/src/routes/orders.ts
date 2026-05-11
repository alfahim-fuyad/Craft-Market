import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  ordersTable,
  orderItemsTable,
  cartsTable,
  cartItemsTable,
  productsTable,
  productImagesTable,
  addressesTable,
  couponsTable,
  activityTable,
} from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { authenticate, requireAdmin, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

async function formatOrderDetail(order: typeof ordersTable.$inferSelect) {
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  const [address] = await db.select().from(addressesTable).where(eq(addressesTable.id, order.addressId)).limit(1);
  return {
    id: order.id,
    status: order.status,
    subtotal: parseFloat(order.subtotal),
    discount: parseFloat(order.discount),
    total: parseFloat(order.total),
    couponCode: order.couponCode,
    trackingNumber: order.trackingNumber,
    items: items.map((i) => ({
      id: i.id,
      productId: i.productId,
      productName: i.productName,
      productImage: i.productImage,
      price: parseFloat(i.price),
      quantity: i.quantity,
      subtotal: parseFloat(i.subtotal),
    })),
    address: address ? {
      id: address.id,
      fullName: address.fullName,
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      isDefault: address.isDefault,
    } : null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

router.get("/orders", authenticate, async (req: AuthRequest, res) => {
  try {
    const orders = await db.select().from(ordersTable).where(eq(ordersTable.userId, req.userId!));
    const result = await Promise.all(
      orders.map(async (o) => {
        const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, o.id));
        return {
          id: o.id,
          status: o.status,
          subtotal: parseFloat(o.subtotal),
          discount: parseFloat(o.discount),
          total: parseFloat(o.total),
          couponCode: o.couponCode,
          trackingNumber: o.trackingNumber,
          itemCount: items.length,
          createdAt: o.createdAt.toISOString(),
        };
      })
    );
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/orders", authenticate, async (req: AuthRequest, res) => {
  try {
    const { addressId, couponCode, notes } = req.body;
    if (!addressId) { res.status(400).json({ error: "addressId is required" }); return; }
    const [cart] = await db.select().from(cartsTable).where(eq(cartsTable.userId, req.userId!)).limit(1);
    if (!cart) { res.status(400).json({ error: "Cart is empty" }); return; }
    const cartItems = await db.select().from(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));
    if (cartItems.length === 0) { res.status(400).json({ error: "Cart is empty" }); return; }

    let subtotal = 0;
    const orderItemData = await Promise.all(
      cartItems.map(async (ci) => {
        const [product] = await db.select().from(productsTable).where(eq(productsTable.id, ci.productId)).limit(1);
        const [img] = await db.select().from(productImagesTable).where(eq(productImagesTable.productId, ci.productId)).limit(1);
        const price = parseFloat(ci.priceAtAdd);
        const itemSubtotal = price * ci.quantity;
        subtotal += itemSubtotal;
        return {
          productId: ci.productId,
          productName: product?.name ?? "Unknown",
          productImage: img?.url ?? null,
          price: String(price),
          quantity: ci.quantity,
          subtotal: String(itemSubtotal),
        };
      })
    );

    let discount = 0;
    const effectiveCoupon = couponCode || cart.couponCode;
    if (effectiveCoupon) {
      const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, effectiveCoupon)).limit(1);
      if (coupon && coupon.isActive) {
        if (coupon.discountType === "percentage") {
          discount = subtotal * (parseFloat(coupon.discountValue) / 100);
        } else {
          discount = parseFloat(coupon.discountValue);
        }
        discount = Math.min(discount, subtotal);
        await db.update(couponsTable).set({ usageCount: sql`${couponsTable.usageCount} + 1` }).where(eq(couponsTable.id, coupon.id));
      }
    }

    const total = subtotal - discount;
    const [order] = await db.insert(ordersTable).values({
      userId: req.userId!,
      subtotal: String(subtotal),
      discount: String(discount),
      total: String(total),
      couponCode: effectiveCoupon ?? null,
      notes,
      addressId,
    }).returning();

    await Promise.all(
      orderItemData.map((item) =>
        db.insert(orderItemsTable).values({ orderId: order.id, ...item })
      )
    );

    await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));
    await db.update(cartsTable).set({ couponCode: null }).where(eq(cartsTable.id, cart.id));
    await db.insert(activityTable).values({
      type: "order_placed",
      description: `Order #${order.id} placed — $${total.toFixed(2)}`,
    });

    res.status(201).json(await formatOrderDetail(order));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/orders/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [order] = await db.select().from(ordersTable)
      .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.userId!)))
      .limit(1);
    if (!order) { res.status(404).json({ error: "Order not found" }); return; }
    res.json(await formatOrderDetail(order));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/orders/:id/status", authenticate, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status, trackingNumber } = req.body;
    const updates: Record<string, unknown> = { status, updatedAt: new Date() };
    if (trackingNumber) updates.trackingNumber = trackingNumber;
    const [order] = await db.update(ordersTable).set(updates).where(eq(ordersTable.id, id)).returning();
    if (!order) { res.status(404).json({ error: "Order not found" }); return; }
    if (status === "shipped") {
      await db.insert(activityTable).values({ type: "order_shipped", description: `Order #${id} shipped` });
    }
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    res.json({
      id: order.id,
      status: order.status,
      subtotal: parseFloat(order.subtotal),
      discount: parseFloat(order.discount),
      total: parseFloat(order.total),
      couponCode: order.couponCode,
      trackingNumber: order.trackingNumber,
      itemCount: items.length,
      createdAt: order.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/orders", authenticate, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { status, page = "1" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = 20;
    const offset = (pageNum - 1) * limitNum;
    let query = db.select().from(ordersTable).$dynamic();
    if (status) query = query.where(eq(ordersTable.status, status as typeof ordersTable.$inferSelect['status']));
    const orders = await query.limit(limitNum).offset(offset);
    const result = await Promise.all(
      orders.map(async (o) => {
        const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, o.id));
        return {
          id: o.id,
          status: o.status,
          subtotal: parseFloat(o.subtotal),
          discount: parseFloat(o.discount),
          total: parseFloat(o.total),
          couponCode: o.couponCode,
          trackingNumber: o.trackingNumber,
          itemCount: items.length,
          createdAt: o.createdAt.toISOString(),
        };
      })
    );
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
