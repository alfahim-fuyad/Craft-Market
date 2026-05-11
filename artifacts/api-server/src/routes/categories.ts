import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { categoriesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authenticate, requireAdmin, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/categories", async (req, res) => {
  try {
    const categories = await db.select().from(categoriesTable);
    res.json(
      categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        icon: c.icon,
        description: c.description,
        imageUrl: c.imageUrl,
        productCount: c.productCount,
      }))
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/categories", authenticate, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { name, slug, icon, description, imageUrl } = req.body;
    if (!name || !slug || !icon) {
      res.status(400).json({ error: "Name, slug, and icon are required" });
      return;
    }
    const [cat] = await db
      .insert(categoriesTable)
      .values({ name, slug, icon, description, imageUrl })
      .returning();
    res.status(201).json({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon,
      description: cat.description,
      imageUrl: cat.imageUrl,
      productCount: cat.productCount,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/categories/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [cat] = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.id, id))
      .limit(1);
    if (!cat) {
      res.status(404).json({ error: "Category not found" });
      return;
    }
    res.json({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon,
      description: cat.description,
      imageUrl: cat.imageUrl,
      productCount: cat.productCount,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
