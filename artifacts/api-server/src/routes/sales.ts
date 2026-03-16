import { Router, type IRouter } from "express";
import { db, salesTable, salesItemsTable, productsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { CreateSaleBody, GetSaleParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/sales", async (_req, res) => {
  try {
    const sales = await db
      .select()
      .from(salesTable)
      .orderBy(sql`${salesTable.timestamp} DESC`);

    const mapped = sales.map((s) => ({
      ...s,
      subtotal: parseFloat(s.subtotal),
      tax: parseFloat(s.tax),
      totalAmount: parseFloat(s.totalAmount),
      timestamp: s.timestamp.toISOString(),
    }));

    res.json(mapped);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/sales", async (req, res) => {
  try {
    const body = CreateSaleBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: "Invalid sale data" });
      return;
    }

    const { items, patientName, doctorName } = body.data;

    if (!items || items.length === 0) {
      res.status(400).json({ error: "Sale must have at least one item" });
      return;
    }

    const result = await db.transaction(async (tx) => {
      let subtotal = 0;
      const resolvedItems: Array<{
        productId: number;
        productName: string;
        quantity: number;
        priceAtSale: number;
        subtotal: number;
      }> = [];

      for (const item of items) {
        const [product] = await tx
          .select()
          .from(productsTable)
          .where(eq(productsTable.id, item.productId));

        if (!product) {
          throw new Error(`Product ${item.productId} not found`);
        }

        if (product.stockLevel < item.quantity) {
          throw new Error(
            `Insufficient stock for ${product.name}. Available: ${product.stockLevel}`,
          );
        }

        const priceAtSale = parseFloat(product.price);
        const itemSubtotal = priceAtSale * item.quantity;
        subtotal += itemSubtotal;

        await tx
          .update(productsTable)
          .set({ stockLevel: product.stockLevel - item.quantity })
          .where(eq(productsTable.id, item.productId));

        resolvedItems.push({
          productId: item.productId,
          productName: product.name,
          quantity: item.quantity,
          priceAtSale,
          subtotal: itemSubtotal,
        });
      }

      const TAX_RATE = 0.05;
      const tax = subtotal * TAX_RATE;
      const totalAmount = subtotal + tax;

      const [sale] = await tx
        .insert(salesTable)
        .values({
          subtotal: String(subtotal.toFixed(2)),
          tax: String(tax.toFixed(2)),
          totalAmount: String(totalAmount.toFixed(2)),
          patientName: patientName ?? null,
          doctorName: doctorName ?? null,
        })
        .returning();

      for (const item of resolvedItems) {
        await tx.insert(salesItemsTable).values({
          saleId: sale.id,
          productId: item.productId,
          productName: item.productName,
          quantity: item.quantity,
          priceAtSale: String(item.priceAtSale.toFixed(2)),
          subtotal: String(item.subtotal.toFixed(2)),
        });
      }

      return sale;
    });

    res.status(201).json({
      ...result,
      subtotal: parseFloat(result.subtotal),
      tax: parseFloat(result.tax),
      totalAmount: parseFloat(result.totalAmount),
      timestamp: result.timestamp.toISOString(),
    });
  } catch (err: unknown) {
    console.error(err);
    const message = err instanceof Error ? err.message : "Internal server error";
    if (
      message.includes("not found") ||
      message.includes("Insufficient stock")
    ) {
      res.status(400).json({ error: message });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

router.get("/sales/:id", async (req, res) => {
  try {
    const params = GetSaleParams.safeParse({ id: req.params.id });
    if (!params.success) {
      res.status(400).json({ error: "Invalid sale ID" });
      return;
    }

    const [sale] = await db
      .select()
      .from(salesTable)
      .where(eq(salesTable.id, params.data.id));

    if (!sale) {
      res.status(404).json({ error: "Sale not found" });
      return;
    }

    const items = await db
      .select()
      .from(salesItemsTable)
      .where(eq(salesItemsTable.saleId, params.data.id));

    res.json({
      ...sale,
      subtotal: parseFloat(sale.subtotal),
      tax: parseFloat(sale.tax),
      totalAmount: parseFloat(sale.totalAmount),
      timestamp: sale.timestamp.toISOString(),
      items: items.map((i) => ({
        ...i,
        priceAtSale: parseFloat(i.priceAtSale),
        subtotal: parseFloat(i.subtotal),
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
