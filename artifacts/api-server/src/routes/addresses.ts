import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { addressesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authenticate, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

function formatAddress(a: typeof addressesTable.$inferSelect) {
  return {
    id: a.id,
    fullName: a.fullName,
    phone: a.phone,
    addressLine1: a.addressLine1,
    addressLine2: a.addressLine2,
    city: a.city,
    state: a.state,
    postalCode: a.postalCode,
    country: a.country,
    isDefault: a.isDefault,
  };
}

router.get("/addresses", authenticate, async (req: AuthRequest, res) => {
  try {
    const addresses = await db.select().from(addressesTable).where(eq(addressesTable.userId, req.userId!));
    res.json(addresses.map(formatAddress));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/addresses", authenticate, async (req: AuthRequest, res) => {
  try {
    const { fullName, phone, addressLine1, addressLine2, city, state, postalCode, country, isDefault } = req.body;
    if (isDefault) {
      await db.update(addressesTable).set({ isDefault: false }).where(eq(addressesTable.userId, req.userId!));
    }
    const [address] = await db.insert(addressesTable).values({
      userId: req.userId!,
      fullName,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country: country ?? "US",
      isDefault: isDefault ?? false,
    }).returning();
    res.status(201).json(formatAddress(address));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/addresses/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const updates = req.body;
    if (updates.isDefault) {
      await db.update(addressesTable).set({ isDefault: false }).where(eq(addressesTable.userId, req.userId!));
    }
    const [address] = await db.update(addressesTable).set(updates)
      .where(and(eq(addressesTable.id, id), eq(addressesTable.userId, req.userId!)))
      .returning();
    if (!address) { res.status(404).json({ error: "Address not found" }); return; }
    res.json(formatAddress(address));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/addresses/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(addressesTable).where(and(eq(addressesTable.id, id), eq(addressesTable.userId, req.userId!)));
    res.json({ message: "Address deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
