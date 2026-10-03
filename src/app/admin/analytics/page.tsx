import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getDB } from "@/lib/db";
import type { Document } from "mongodb";

type OrderItem = { productId: string; name: string; price: number; quantity: number };
type OrderDoc = Document & { total?: number; paymentStatus?: string; createdAt?: Date | string; items?: OrderItem[] };
type ProductDoc = Document & { categorySlug?: string };

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
}

export default async function AdminAnalyticsPage() {
  const session = await getServerSession(authOptions);
  const sessionUser = session?.user as { role?: string } | undefined;

  if (!sessionUser?.role || sessionUser.role !== "admin") {
    redirect("/");
  }

  const db = await getDB();
  const [orders, products] = await Promise.all([
    db.collection<OrderDoc>("orders").find({}).toArray(),
    db.collection<ProductDoc>("products").find({ deleted: { $ne: true } }).toArray(),
  ]);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentOrders = orders.filter((o) => o.paymentStatus === "paid" && o.createdAt && new Date(o.createdAt) >= thirtyDaysAgo);
  const revenue30d = recentOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  const productCategoryById = new Map<string, string>();
  for (const p of products) {
    if (p._id) productCategoryById.set(String(p._id), p.categorySlug || "uncategorized");
  }

  const quantityByCategory = new Map<string, number>();
  const quantityByProductName = new Map<string, number>();

  for (const order of orders.filter((item) => item.paymentStatus === "paid")) {
    for (const item of order.items || []) {
      const category = productCategoryById.get(String(item.productId)) || "uncategorized";
      quantityByCategory.set(category, (quantityByCategory.get(category) || 0) + item.quantity);
      quantityByProductName.set(
        item.name,
        (quantityByProductName.get(item.name) || 0) + item.quantity,
      );
    }
  }

  const categoryRows = [...quantityByCategory.entries()].sort((a, b) => b[1] - a[1]);
  const bestSellers = [...quantityByProductName.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const topCategory = categoryRows[0]?.[0] || "-";

  return (
    <div>
      <div className="mb-10">
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-600">Insights</p>
        <h1 className="mt-2 text-4xl font-semibold text-zinc-950">Analytics</h1>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-sm text-zinc-500">Revenue (last 30 days)</h2>
          <div className="text-4xl font-semibold text-emerald-700">{formatCurrency(revenue30d)}</div>
          <div className="mt-2 text-sm text-zinc-400">{recentOrders.length} order(s)</div>
        </div>
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-sm text-zinc-500">Top category by units sold</h2>
          <div className="text-2xl font-semibold capitalize text-zinc-950">{topCategory}</div>
          <div className="mt-2 text-sm text-zinc-400">
            {categoryRows[0]?.[1] || 0} unit(s) sold
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-zinc-950">Orders by category</h2>
          {categoryRows.length === 0 ? (
            <p className="text-sm text-zinc-500">No sales data yet.</p>
          ) : (
            <div className="space-y-3">
              {categoryRows.map(([category, qty]) => (
                <div key={category} className="flex items-center justify-between text-sm">
                  <span className="capitalize text-zinc-700">{category}</span>
                  <span className="font-semibold text-zinc-950">{qty} sold</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-zinc-950">Best sellers</h2>
          {bestSellers.length === 0 ? (
            <p className="text-sm text-zinc-500">No sales data yet.</p>
          ) : (
            <div className="space-y-3">
              {bestSellers.map(([name, qty], index) => (
                <div key={name} className="flex items-center justify-between text-sm">
                  <span className="text-zinc-700">
                    {index + 1}. {name}
                  </span>
                  <span className="font-semibold text-zinc-950">{qty} sold</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
