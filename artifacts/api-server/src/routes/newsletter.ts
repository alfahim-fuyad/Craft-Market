import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { newsletterTable } from "@workspace/db";

const router: IRouter = Router();

router.post("/newsletter/subscribe", async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email) { res.status(400).json({ error: "Email is required" }); return; }
    const existing = await db.select().from(newsletterTable);
    const alreadySubscribed = existing.some((s) => s.email === email);
    if (alreadySubscribed) {
      res.json({ message: "Already subscribed" });
      return;
    }
    await db.insert(newsletterTable).values({ email, name });
    res.json({ message: "Subscribed successfully! Welcome to HeartMade Store." });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
