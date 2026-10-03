import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getDB } from "@/lib/db";
import type { Document } from "mongodb";

type OrderDoc = Document & {
  email?: string;
  total?: number;
  status?: string;
  paymentStatus?: string;
  createdAt?: Date | string;
};

type ProductDoc = Document & {
  name?: string;
  stock?: number;
  categorySlug?: string;
  deleted?: boolean;
  variants?: Array<{ stock: number }>;
};

function startOfMonth() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
}

function statusStyles(status?: string) {
  switch (status) {
    case "delivered":
      return "bg-emerald-100 text-emerald-800";
    case "shipped":
      return "bg-sky-100 text-sky-800";
    case "processing":
      return "bg-amber-100 text-amber-800";
    case "cancelled":
      return "bg-rose-100 text-rose-800";
    default:
      return "bg-zinc-100 text-zinc-700";
  }
}

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  const sessionUser = session?.user as { role?: string } | undefined;

  if (!sessionUser?.role || sessionUser.role !== "admin") {
    redirect("/");
  }

  const db = await getDB();
  const [allOrders, allProducts] = await Promise.all([
    db.collection<OrderDoc>("orders").find({}).sort({ createdAt: -1 }).toArray(),
    db.collection<ProductDoc>("products").find({ deleted: { $ne: true } }).toArray(),
  ]);

  const monthStart = startOfMonth();
  const ordersThisMonth = allOrders.filter(
    (o) => o.createdAt && new Date(o.createdAt) >= monthStart,
  );
  const paidOrdersThisMonth = ordersThisMonth.filter((o) => o.paymentStatus === "paid");
  const paidRevenueThisMonth = paidOrdersThisMonth
    .reduce((sum, o) => sum + (o.total || 0), 0);
  const orderValueThisMonth = ordersThisMonth.reduce((sum, o) => sum + (o.total || 0), 0);
  const unpaidOrdersCount = allOrders.filter(
    (o) => o.paymentStatus !== "paid" && o.status !== "cancelled",
  ).length;
  const lowStockProducts = allProducts.filter((p) => (p.variants?.length ? p.variants.reduce((sum, variant) => sum + variant.stock, 0) : p.stock ?? 0) <= 5);

  const categoryCounts = new Map<string, number>();
  for (const p of allProducts) {
    const slug = p.categorySlug || "uncategorized";
    categoryCounts.set(slug, (categoryCounts.get(slug) || 0) + 1);
  }
  let topCategory = "-";
  let topCategoryCount = 0;
  for (const [slug, count] of categoryCounts.entries()) {
    if (count > topCategoryCount) {
      topCategory = slug;
      topCategoryCount = count;
    }
  }

  const recentOrders = [...allOrders]
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, 10);

  return (
    <div>
      <div className="mb-10">
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-600">Overview</p>
        <h1 className="mt-2 text-4xl font-semibold text-zinc-950">Dashboard</h1>
      </div>

      <div className="mb-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="text-sm text-zinc-500">Order value this month</div>
          <div className="mt-2 text-3xl font-semibold text-zinc-950">{formatCurrency(orderValueThisMonth)}</div>
        </div>
        <div className="rounded-[1.75rem] border border-emerald-200 bg-emerald-50/50 p-6 shadow-sm">
          <div className="text-sm text-emerald-700">Actually collected this month</div>
          <div className="mt-2 text-3xl font-semibold text-emerald-700">{formatCurrency(paidRevenueThisMonth)}</div>
          <div className="mt-1 text-xs text-emerald-600">{paidOrdersThisMonth.length} paid order(s), confirmed by Paystack</div>
        </div>
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="text-sm text-zinc-500">Orders awaiting payment</div>
          <div className="mt-2 text-3xl font-semibold text-amber-600">{unpaidOrdersCount}</div>
        </div>
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="text-sm text-zinc-500">Low stock alerts</div>
          <div className="mt-2 text-3xl font-semibold text-rose-600">{lowStockProducts.length}</div>
          <div className="mt-1 text-xs text-zinc-400">5 units or fewer</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-zinc-950">Recent orders</h2>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-zinc-500">No orders yet.</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={String(order._id)}
                  className="flex items-center justify-between rounded-[1.25rem] border border-zinc-100 px-4 py-3"
                >
                  <div>
                    <div className="text-sm font-medium text-zinc-900">{order.email || "Unknown"}</div>
                    <div className="text-xs text-zinc-400">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-zinc-900">
                      {formatCurrency(order.total || 0)}
                    </span>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles(order.status)}`}>
                      {order.status || "pending"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="mb-1 text-lg font-semibold text-zinc-950">Low stock products</h2>
          <p className="mb-4 text-xs text-zinc-400">
            Top category by catalog size: <span className="capitalize">{topCategory}</span> ({topCategoryCount})
          </p>
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-zinc-500">Everything is well stocked.</p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.slice(0, 10).map((product) => (
                <div
                  key={String(product._id)}
                  className="flex items-center justify-between rounded-[1.25rem] border border-rose-100 bg-rose-50/40 px-4 py-3"
                >
                  <span className="text-sm font-medium text-zinc-900">{product.name}</span>
                  <span className="text-sm font-semibold text-rose-600">{product.stock ?? 0} left</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
