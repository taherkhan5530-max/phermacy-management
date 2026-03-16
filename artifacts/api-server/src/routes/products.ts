import { Router, type IRouter } from "express";
import { db, productsTable } from "@workspace/db";
import { eq, like, lt, or } from "drizzle-orm";
import {
  ListProductsQueryParams,
  CreateProductBody,
  UpdateProductBody,
  GetProductParams,
  UpdateProductParams,
  DeleteProductParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products", async (req, res) => {
  try {
    const query = ListProductsQueryParams.safeParse(req.query);
    if (!query.success) {
      res.status(400).json({ error: "Invalid query parameters" });
      return;
    }

    const { search, lowStock } = query.data;
    let products;

    if (lowStock) {
      products = await db
        .select()
        .from(productsTable)
        .where(lt(productsTable.stockLevel, 10));
    } else if (search) {
      products = await db
        .select()
        .from(productsTable)
        .where(
          or(
            like(productsTable.name, `%${search}%`),
            like(productsTable.sku, `%${search}%`),
          ),
        );
    } else {
      products = await db.select().from(productsTable);
    }

    const mapped = products.map((p) => ({
      ...p,
      price: parseFloat(p.price),
      createdAt: p.createdAt.toISOString(),
      expiryDate: p.expiryDate,
    }));

    res.json(mapped);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/products", async (req, res) => {
  try {
    const body = CreateProductBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: "Invalid product data" });
      return;
    }

    const [product] = await db
      .insert(productsTable)
      .values({
        name: body.data.name,
        sku: body.data.sku,
        category: body.data.category,
        batchNo: body.data.batchNo,
        manufacturer: body.data.manufacturer,
        price: String(body.data.price),
        stockLevel: body.data.stockLevel,
        expiryDate: body.data.expiryDate,
      })
      .returning();

    res.status(201).json({
      ...product,
      price: parseFloat(product.price),
      createdAt: product.createdAt.toISOString(),
    });
  } catch (err: unknown) {
    console.error(err);
    const message = err instanceof Error ? err.message : "Internal server error";
    if (message.includes("unique")) {
      res.status(400).json({ error: "SKU already exists" });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const params = GetProductParams.safeParse({ id: req.params.id });
    if (!params.success) {
      res.status(400).json({ error: "Invalid product ID" });
      return;
    }

    const [product] = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.id, params.data.id));

    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    res.json({
      ...product,
      price: parseFloat(product.price),
      createdAt: product.createdAt.toISOString(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/products/:id", async (req, res) => {
  try {
    const params = UpdateProductParams.safeParse({ id: req.params.id });
    if (!params.success) {
      res.status(400).json({ error: "Invalid product ID" });
      return;
    }

    const body = UpdateProductBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: "Invalid product data" });
      return;
    }

    const updates: Record<string, unknown> = {};
    if (body.data.name !== undefined) updates.name = body.data.name;
    if (body.data.sku !== undefined) updates.sku = body.data.sku;
    if (body.data.category !== undefined) updates.category = body.data.category;
    if (body.data.batchNo !== undefined) updates.batchNo = body.data.batchNo;
    if (body.data.manufacturer !== undefined) updates.manufacturer = body.data.manufacturer;
    if (body.data.price !== undefined) updates.price = String(body.data.price);
    if (body.data.stockLevel !== undefined) updates.stockLevel = body.data.stockLevel;
    if (body.data.expiryDate !== undefined) updates.expiryDate = body.data.expiryDate;

    const [updated] = await db
      .update(productsTable)
      .set(updates)
      .where(eq(productsTable.id, params.data.id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    res.json({
      ...updated,
      price: parseFloat(updated.price),
      createdAt: updated.createdAt.toISOString(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/products/:id", async (req, res) => {
  try {
    const params = DeleteProductParams.safeParse({ id: req.params.id });
    if (!params.success) {
      res.status(400).json({ error: "Invalid product ID" });
      return;
    }

    const [deleted] = await db
      .delete(productsTable)
      .where(eq(productsTable.id, params.data.id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
