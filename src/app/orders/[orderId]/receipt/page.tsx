import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PrintReceiptButton from "@/components/PrintReceiptButton";
import Link from "next/link";
import { getDB } from "@/lib/db";
import { ObjectId } from "mongodb";
import { cookies } from "next/headers";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { verifyOrderAccessToken } from "@/lib/order-access";
import { notFound, redirect } from "next/navigation";

type ReceiptItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  variant?: { size?: string; color?: string };
};
type ReceiptOrder = {
  _id: ObjectId;
  email?: string;
  customerName?: string;
  phone?: string;
  items?: ReceiptItem[];
  total?: number;
  paymentStatus?: string;
  paymentReference?: string;
  paymentProvider?: string;
  paidAt?: Date | string;
  createdAt?: Date | string;
  ownerUserId?: string;
  trackingAccessTokenHash?: string;
  trackingAccessTokenHashes?: string[];
  shippingAddress?: Record<string, string>;
};

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
}

function formatDate(value?: Date | string) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });
}

export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  if (!ObjectId.isValid(orderId)) notFound();

  const db = await getDB();
  const order = (await db.collection("orders").findOne({ _id: new ObjectId(orderId) })) as ReceiptOrder | null;
  if (!order) notFound();

  const session = await getServerSession(authOptions);
  const isOwner = Boolean(session?.user?.id && order.ownerUserId === session.user.id);
  const isAdmin = session?.user?.role === "admin";
  const cookieStore = await cookies();
  const trackingToken = cookieStore.get(`nm_order_${orderId}`)?.value;
  const validHashes = order.trackingAccessTokenHashes ?? (order.trackingAccessTokenHash ? [order.trackingAccessTokenHash] : []);
  const hasGuestAccess = Boolean(trackingToken && validHashes.some((hash) => verifyOrderAccessToken(trackingToken, hash)));
  if (!isOwner && !isAdmin && !hasGuestAccess) {
    redirect(`/auth/signin?callbackUrl=${encodeURIComponent(`/orders/${orderId}/receipt`)}`);
  }

  // A receipt only exists once payment is confirmed.
  if (order.paymentStatus !== "paid") redirect(`/orders/${orderId}`);

  const shortCode = orderId.slice(-8).toUpperCase();
  const receiptNumber = `NM-${shortCode}`;
  const items = order.items ?? [];
  const address = order.shippingAddress;
  const addressLine = address
    ? [address.street, address.city, address.region, address.postalCode, address.country].filter(Boolean).join(", ")
    : "";

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f4ef] print:bg-white">
      <div className="print:hidden"><Header /></div>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-8 sm:py-12 print:max-w-none print:p-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link href={`/orders/${orderId}`} className="text-sm font-semibold text-[#173a2a] underline underline-offset-4">← Back to order</Link>
          <PrintReceiptButton />
        </div>

        <section className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm print:rounded-none print:border-0 print:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-4 bg-[#173a2a] p-6 text-white sm:p-8 print:bg-white print:text-[#17251e] print:border-b print:border-zinc-300">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#e4c5a5] print:text-[#8b5a36]">NEEYAH MUSE</p>
              <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">Payment receipt</h1>
            </div>
            <div className="text-right text-sm">
              <p className="font-mono font-bold">{receiptNumber}</p>
              <p className="mt-1 text-white/80 print:text-zinc-600">Paid {formatDate(order.paidAt ?? order.createdAt)}</p>
              <span className="mt-2 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">PAID</span>
            </div>
          </div>

          <div className="space-y-8 p-6 sm:p-8">
            <div className="grid gap-6 text-sm sm:grid-cols-2">
              <div>
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Billed to</h2>
                {order.customerName ? <p className="mt-2 font-semibold text-zinc-950">{order.customerName}</p> : null}
                {order.email ? <p className="mt-1 break-words text-zinc-700">{order.email}</p> : null}
                {order.phone ? <p className="mt-1 text-zinc-700">{order.phone}</p> : null}
              </div>
              <div>
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Delivery address</h2>
                <p className="mt-2 text-zinc-700">{addressLine || "—"}</p>
              </div>
              <div>
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Payment</h2>
                <p className="mt-2 text-zinc-700">Paid by {order.paymentProvider === "paystack" ? "Paystack" : "card / bank"} · NGN</p>
                {order.paymentReference ? <p className="mt-1 break-all font-mono text-xs text-zinc-600">Ref: {order.paymentReference}</p> : null}
              </div>
              <div>
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Order</h2>
                <p className="mt-2 font-mono text-zinc-700">#{shortCode}</p>
                <p className="mt-1 text-zinc-600">Placed {formatDate(order.createdAt)}</p>
              </div>
            </div>

            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Items</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-120 text-sm">
                  <thead>
                    <tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wider text-zinc-500">
                      <th className="py-2 pr-3 font-semibold">Item</th>
                      <th className="px-3 py-2 text-right font-semibold">Price</th>
                      <th className="px-3 py-2 text-right font-semibold">Qty</th>
                      <th className="py-2 pl-3 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => (
                      <tr key={`${item.productId}-${index}`} className="border-b border-zinc-100">
                        <td className="py-3 pr-3 text-zinc-900">
                          {item.name}
                          {item.variant?.size || item.variant?.color ? <span className="block text-xs text-zinc-500">{[item.variant.size, item.variant.color].filter(Boolean).join(" · ")}</span> : null}
                        </td>
                        <td className="px-3 py-3 text-right text-zinc-700">{formatNaira(item.price)}</td>
                        <td className="px-3 py-3 text-right text-zinc-700">{item.quantity}</td>
                        <td className="py-3 pl-3 text-right font-semibold text-zinc-950">{formatNaira(item.price * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-zinc-300 pt-4 text-base font-bold text-zinc-950">
                <span>Total paid</span>
                <span>{formatNaira(order.total ?? 0)}</span>
              </div>
              <p className="mt-1 text-right text-xs text-zinc-500">Delivery is arranged after the order and is not included above.</p>
            </div>

            <p className="border-t border-zinc-200 pt-5 text-center text-xs text-zinc-500">
              Thank you for shopping with NEEYAH Muse. Keep this receipt as proof of payment. Questions? Contact us with receipt {receiptNumber}.
            </p>
          </div>
        </section>
      </main>

      <div className="print:hidden"><Footer /></div>
    </div>
  );
}