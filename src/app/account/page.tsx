import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getDB } from "@/lib/db";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import type { ObjectId } from "mongodb";
import { ArrowUpRight, PackageCheck, ShoppingBag } from "lucide-react";

type AccountOrder = {
  _id: ObjectId;
  total?: number;
  status?: string;
  paymentStatus?: string;
  createdAt?: Date | string;
  items?: Array<{ quantity?: number }>;
  trackingNumber?: string;
};

function formatNaira(value: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);
}

function titleCase(value: string) {
  return value.replaceAll("_", " ").replaceAll(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function AccountPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.email) redirect("/auth/signin?callbackUrl=%2Faccount");
  if (session.user.role === "admin") redirect("/admin");

  const db = await getDB();
  const filter = { ownerUserId: session.user.id };
  const orders = await db.collection<AccountOrder>("orders").find(filter, {
    projection: { _id: 1, total: 1, status: 1, paymentStatus: 1, createdAt: 1, items: 1, trackingNumber: 1 },
  }).sort({ createdAt: -1 }).limit(50).toArray();

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f1e9]">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <div className="overflow-hidden rounded-4xl bg-[#173a2a] p-7 text-white shadow-xl sm:p-10">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#e4c5a5]">Your NEEYAH MUSE account</p>
          <h1 className="mt-3 font-(family-name:--font-display) text-4xl sm:text-5xl">Welcome back{session.user.name ? `, ${session.user.name.split(" ")[0]}` : ""}.</h1>
          <p className="mt-3 text-sm leading-6 text-white/80">View your purchases and follow each order as it makes its way to you.</p>
        </div>

        <section aria-labelledby="profile-heading" className="mt-7 rounded-3xl border border-[#17251e]/10 bg-[#fffdf8] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8b5a36]">Your details</p>
              <h2 id="profile-heading" className="mt-1 font-(family-name:--font-display) text-2xl text-[#17251e]">Profile</h2>
            </div>
            <span className="rounded-full bg-[#edf1eb] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#173a2a]">Customer account</span>
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#58655d]">Name</dt><dd className="mt-1 text-sm font-semibold text-[#17251e]">{session.user.name || "NEEYAH Muse customer"}</dd></div>
            <div><dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#58655d]">Email</dt><dd className="mt-1 wrap-break-word text-sm font-semibold text-[#17251e]">{session.user.email}</dd></div>
          </dl>
        </section>

        <section id="orders" className="mt-9 scroll-mt-24">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8b5a36]">Purchase history</p>
              <h2 className="mt-1 font-(family-name:--font-display) text-3xl text-[#17251e]">My orders</h2>
            </div>
            <Link href="/" className="inline-flex items-center gap-1 text-xs font-semibold text-[#173a2a] hover:underline">Continue shopping <ArrowUpRight className="h-3.5 w-3.5" /></Link>
          </div>

          {orders.length ? (
            <div className="space-y-4">
              {orders.map((order) => {
                const orderId = order._id.toString();
                const createdAt = order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-NG", { dateStyle: "medium" }) : "Recent order";
                const quantity = order.items?.reduce((count, item) => count + Number(item.quantity ?? 0), 0) ?? 0;
                return (
                  <article key={orderId} className="flex flex-col gap-5 rounded-3xl border border-[#17251e]/10 bg-[#fffdf8] p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div className="flex items-start gap-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#edf1eb] text-[#173a2a]"><PackageCheck className="h-5 w-5" /></span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#69756d]">Order #{orderId.slice(-8).toUpperCase()} · {createdAt}</p>
                        <p className="mt-1 text-sm font-semibold text-[#17251e]">{quantity} {quantity === 1 ? "piece" : "pieces"} · {formatNaira(Number(order.total ?? 0))}</p>
                        <div className="mt-2 flex flex-wrap gap-2 text-[10px] font-semibold">
                          <span className="rounded-full bg-[#edf1eb] px-2.5 py-1 text-[#173a2a]">{titleCase(order.status || "pending")}</span>
                          <span className={`rounded-full px-2.5 py-1 ${order.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>Payment {titleCase(order.paymentStatus || "pending")}</span>
                          {order.trackingNumber ? <span className="rounded-full bg-[#f5eee6] px-2.5 py-1 text-[#70472e]">Tracking added</span> : null}
                        </div>
                      </div>
                    </div>
                    <Link href={`/orders/${orderId}`} className="inline-flex w-fit items-center gap-2 rounded-full border border-[#173a2a]/20 px-4 py-2.5 text-xs font-semibold text-[#173a2a] transition hover:bg-[#173a2a] hover:text-white">Track order <ArrowUpRight className="h-3.5 w-3.5" /></Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[#17251e]/20 bg-[#fffdf8]/70 px-6 py-12 text-center">
              <ShoppingBag className="mx-auto h-8 w-8 text-[#8b5a36]" />
              <h3 className="mt-4 font-semibold text-[#17251e]">Your story with us starts here.</h3>
              <p className="mt-2 text-sm text-[#58655d]">Once you place an order while signed in, you can follow its progress here.</p>
              <Link href="/" className="mt-5 inline-flex rounded-full bg-[#173a2a] px-5 py-3 text-sm font-semibold text-white hover:bg-[#24543d]">Explore the edit</Link>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
