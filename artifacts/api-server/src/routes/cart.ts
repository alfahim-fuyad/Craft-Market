import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { cartsTable, cartItemsTable, productsTable, productImagesTable, couponsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authenticate, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

async function getOrCreateCart(userId: number) {
  let [cart] = await db.select().from(cartsTable).where(eq(cartsTable.userId, userId)).limit(1);
  if (!cart) {
    [cart] = await db.insert(cartsTable).values({ userId }).returning();
  }
  return cart;
}

async function buildCartResponse(cart: typeof cartsTable.$inferSelect) {
  const items = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.cartId, cart.id));

  const itemDetails = await Promise.all(
    items.map(async (item) => {
      const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId)).limit(1);
      const [img] = await db.select().from(productImagesTable).where(eq(productImagesTable.productId, item.productId)).limit(1);
      const price = parseFloat(item.priceAtAdd);
      return {
        id: item.id,
        productId: item.productId,
        productName: product?.name ?? "Unknown",
        productImage: img?.url ?? null,
        price,
        quantity: item.quantity,
        subtotal: price * item.quantity,
      };
    })
  );

  const subtotal = itemDetails.reduce((sum, i) => sum + i.subtotal, 0);
  let discount = 0;

  if (cart.couponCode) {
    const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, cart.couponCode)).limit(1);
    if (coupon && coupon.isActive) {
      if (coupon.discountType === "percentage") {
        discount = subtotal * (parseFloat(coupon.discountValue) / 100);
      } else {
        discount = parseFloat(coupon.discountValue);
      }
      discount = Math.min(discount, subtotal);
    }
  }

  return {
    id: cart.id,
    items: itemDetails,
    subtotal,
    discount,
    total: subtotal - discount,
    couponCode: cart.couponCode,
  };
}

router.get("/cart", authenticate, async (req: AuthRequest, res) => {
  try {
    const cart = await getOrCreateCart(req.userId!);
    res.json(await buildCartResponse(cart));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/cart/items", authenticate, async (req: AuthRequest, res) => {
  try {
    const { productId, quantity } = req.body;
    const cart = await getOrCreateCart(req.userId!);
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId)).limit(1);
    if (!product) { res.status(404).json({ error: "Product not found" }); return; }
    const [existing] = await db.select().from(cartItemsTable)
      .where(and(eq(cartItemsTable.cartId, cart.id), eq(cartItemsTable.productId, productId)))
      .limit(1);
    if (existing) {
      await db.update(cartItemsTable).set({ quantity: existing.quantity + quantity }).where(eq(cartItemsTable.id, existing.id));
    } else {
      await db.insert(cartItemsTable).values({ cartId: cart.id, productId, quantity, priceAtAdd: product.price });
    }
    res.json(await buildCartResponse(cart));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/cart/items/:itemId", authenticate, async (req: AuthRequest, res) => {
  try {
    const itemId = parseInt(req.params.itemId);
    const { quantity } = req.body;
    const cart = await getOrCreateCart(req.userId!);
    if (quantity <= 0) {
      await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
    } else {
      await db.update(cartItemsTable).set({ quantity }).where(eq(cartItemsTable.id, itemId));
    }
    res.json(await buildCartResponse(cart));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/cart/items/:itemId", authenticate, async (req: AuthRequest, res) => {
  try {
    const itemId = parseInt(req.params.itemId);
    const cart = await getOrCreateCart(req.userId!);
    await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
    res.json(await buildCartResponse(cart));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/cart/clear", authenticate, async (req: AuthRequest, res) => {
  try {
    const cart = await getOrCreateCart(req.userId!);
    await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));
    await db.update(cartsTable).set({ couponCode: null }).where(eq(cartsTable.id, cart.id));
    res.json({ message: "Cart cleared" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/cart/coupon", authenticate, async (req: AuthRequest, res) => {
  try {
    const { code } = req.body;
    const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, code)).limit(1);
    if (!coupon || !coupon.isActive) {
      res.status(400).json({ error: "Invalid or expired coupon" });
      return;
    }
    const cart = await getOrCreateCart(req.userId!);
    await db.update(cartsTable).set({ couponCode: code }).where(eq(cartsTable.id, cart.id));
    const updatedCart = await db.select().from(cartsTable).where(eq(cartsTable.id, cart.id)).limit(1).then(r => r[0]);
    res.json(await buildCartResponse(updatedCart));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
