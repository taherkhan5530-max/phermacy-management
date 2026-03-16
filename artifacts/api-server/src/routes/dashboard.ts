import { Router, type IRouter } from "express";
import { db, productsTable, salesTable } from "@workspace/db";
import { lt, sql, gte } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res) => {
  try {
    const allProducts = await db.select().from(productsTable);
    const lowStockItems = allProducts.filter((p) => p.stockLevel < 10);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todaySales = await db
      .select()
      .from(salesTable)
      .where(gte(salesTable.timestamp, todayStart));

    const allSales = await db.select({ id: salesTable.id }).from(salesTable);

    const totalSalesToday = todaySales.reduce(
      (sum, s) => sum + parseFloat(s.totalAmount),
      0,
    );

    res.json({
      totalProducts: allProducts.length,
      lowStockCount: lowStockItems.length,
      totalSalesToday: Math.round(totalSalesToday * 100) / 100,
      totalSalesCount: allSales.length,
      lowStockItems: lowStockItems.map((p) => ({
        ...p,
        price: parseFloat(p.price),
        createdAt: p.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
