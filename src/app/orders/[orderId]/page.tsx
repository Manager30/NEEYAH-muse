import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ClearCartAfterPayment from "@/components/ClearCartAfterPayment";
import Link from "next/link";
import { getDB } from "@/lib/db";
import { ObjectId } from "mongodb";
import { cookies } from "next/headers";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { verifyOrderAccessToken } from "@/lib/order-access";
import { redirect } from "next/navigation";

type OrderItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  variant?: { size?: string; color?: string };
};
type OrderDoc = {
  _id?: ObjectId;
  items?: OrderItem[];
  total?: number;
  status?: string;
  paymentStatus?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  cancellationReason?: string;
  trackingAccessTokenHash?: string;
  trackingAccessTokenHashes?: string[];
  ownerUserId?: string;
  createdAt?: Date | string;
};

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-16 w-16 text-emerald-600" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="2" className="text-emerald-100" fill="currentColor" fillOpacity="0.1" />
      <path d="M15 24.5L21 30.5L33 17.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function OrderConfirmation({
  params,
  searchParams,
}: {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ payment?: string }>;
}) {
  const [{ orderId }, query] = await Promise.all([params, searchParams]);
  if (!ObjectId.isValid(orderId)) return <NotFound />;
  const db = await getDB();
  const order = await db.collection("orders").findOne({ _id: new ObjectId(orderId) }) as OrderDoc | null;
  if (!order) return <NotFound />;

  const session = await getServerSession(authOptions);
  const isOwner = Boolean(session?.user?.id && order.ownerUserId === session.user.id);
  const isAdmin = session?.user?.role === "admin";
  const cookieStore = await cookies();
  const trackingToken = cookieStore.get(`nm_order_${orderId}`)?.value;
  const validTrackingHashes = order.trackingAccessTokenHashes ?? (order.trackingAccessTokenHash ? [order.trackingAccessTokenHash] : []);
  const hasGuestAccess = Boolean(trackingToken && validTrackingHashes.some((hash) => verifyOrderAccessToken(trackingToken, hash)));
  if (!isOwner && !isAdmin && !hasGuestAccess) {
    redirect(`/auth/signin?callbackUrl=${encodeURIComponent(`/orders/${orderId}${query.payment ? `?payment=${query.payment}` : ""}`)}`);
  }

  const isPaid = order.paymentStatus === "paid";
  const shortCode = orderId.slice(-8).toUpperCase();
  const fulfillmentSteps = [
    { id: "pending", label: "Order received" },
    { id: "processing", label: "Being prepared" },
    { id: "shipped", label: "Shipped" },
    { id: "out_for_delivery", label: "Out for delivery" },
    { id: "delivered", label: "Delivered" },
  ];
  const activeStep = fulfillmentSteps.findIndex((step) => step.id === (order.status ?? "pending"));
  const configuredSupportNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  const supportNumber = configuredSupportNumber.startsWith("0")
    ? `234${configuredSupportNumber.slice(1)}`
    : configuredSupportNumber;
  const supportMessage = encodeURIComponent(`Hello NEEYAH Muse, I need help with order #${shortCode}.`);
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f4ef]">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <ClearCartAfterPayment orderId={orderId} paymentSuccess={query.payment === "success" && isPaid} />
        <section className="rounded-4xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="text-center">
            {isPaid ? <div className="flex justify-center"><CheckIcon /></div> : null}
            <p className="mt-4 text-xs uppercase tracking-[0.35em] text-emerald-700">NEEYAH Muse · Order tracking</p>
            <h1 className="mt-2 font-(family-name:--font-display) text-3xl text-zinc-950 sm:text-4xl">{isPaid ? "Your order is confirmed" : "Your order is being confirmed"}</h1>
            <p className="mt-3 text-sm text-zinc-500">Order reference <span className="font-mono">#{shortCode}</span></p>
            {!isPaid ? <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Payment status: {order.paymentStatus ?? "pending"}. We’ll update this page when Paystack confirms your payment.</p> : null}
            {isPaid ? (
              <Link href={`/orders/${orderId}/receipt`} className="mt-5 inline-flex rounded-full bg-[#173a2a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#24543d]">
                View &amp; download receipt
              </Link>
            ) : null}
          </div>

          <div className="mt-9 grid gap-8 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Items in your order</h2>
              <div className="mt-4 space-y-3">
                {(order.items ?? []).map((item, index) => (
                  <div key={`${item.productId}-${index}`} className="flex justify-between gap-3 text-sm">
                    <span className="text-zinc-700">{item.name}{item.variant?.size ? ` · ${item.variant.size}` : ""}{item.variant?.color ? ` · ${item.variant.color}` : ""} × {item.quantity}</span>
                    <span className="whitespace-nowrap font-medium text-zinc-950">{formatNaira(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-between border-t border-zinc-100 pt-4 font-semibold text-zinc-950"><span>{isPaid ? "Total paid" : "Order total"}</span><span>{formatNaira(order.total ?? 0)}</span></div>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Order progress</h2>
              <div className="mt-4 space-y-3 rounded-2xl bg-[#f6f7f3] p-5 text-sm">
                <p className="flex justify-between gap-4"><span className="text-zinc-600">Payment</span><strong className={isPaid ? "text-emerald-700" : "text-amber-700"}>{order.paymentStatus ?? "pending"}</strong></p>
                <p className="flex justify-between gap-4"><span className="text-zinc-600">Fulfillment</span><strong className="capitalize text-zinc-900">{order.status ?? "pending"}</strong></p>
                {order.trackingNumber ? <p><span className="text-zinc-600">Tracking number</span><br /><strong className="mt-1 inline-block">{order.trackingNumber}</strong></p> : null}
                {order.trackingUrl ? <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="inline-flex font-semibold text-emerald-800 underline underline-offset-4">Track your shipment</a> : null}
                {!order.trackingNumber && !order.trackingUrl ? <p className="text-xs leading-5 text-zinc-500">Shipment tracking will appear here after your order is dispatched.</p> : null}
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-zinc-100 p-5">
            <h2 className="font-semibold text-zinc-950">What happens next</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">After payment is confirmed, our team prepares your order. Your fulfillment status and carrier tracking details will appear here as soon as they are available.</p>
          </div>
          {order.status === "cancelled" ? (
            <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"><p className="font-semibold">This order was cancelled.</p>{order.cancellationReason ? <p className="mt-1 text-rose-800">Reason: {order.cancellationReason}</p> : null}<p className="mt-1 text-rose-800">If you have a question about the cancellation or refund, contact our team with your order reference.</p></div>
          ) : (
            <section aria-label="Order fulfillment progress" className="mt-8 rounded-2xl border border-[#17251e]/10 bg-[#fffdf8] p-5 sm:p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8b5a36]">Live order journey</p>
              <ol className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-5">
                {fulfillmentSteps.map((step, index) => {
                  const complete = activeStep >= 0 && index <= activeStep;
                  const current = index === activeStep;
                  return (
                    <li key={step.id} aria-current={current ? "step" : undefined} className="flex items-center gap-2 sm:flex-col sm:items-start">
                      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[10px] font-bold ${complete ? "border-[#173a2a] bg-[#173a2a] text-white" : "border-[#aab2ac] bg-white text-[#58655d]"}`}>{complete ? "✓" : index + 1}</span>
                      <span className={`text-[11px] font-semibold ${complete ? "text-[#173a2a]" : "text-[#58655d]"}`}>{step.label}</span>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}
          <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-[#edf1eb] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="text-sm font-semibold text-[#17251e]">Need a hand with this order?</p><p className="mt-1 text-xs leading-5 text-[#58655d]">Contact our team and include your order reference so we can help quickly.</p></div>
            {supportNumber ? <a href={`https://wa.me/${supportNumber}?text=${supportMessage}`} target="_blank" rel="noreferrer" className="inline-flex w-fit rounded-full border border-[#173a2a]/20 bg-white px-4 py-2.5 text-xs font-semibold text-[#173a2a] transition hover:bg-[#173a2a] hover:text-white">Message order support ↗</a> : null}
          </div>
          <div className="mt-8 text-center"><Link href="/" className="inline-flex rounded-full bg-emerald-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900">Continue shopping</Link></div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50"><Header /><main className="mx-auto flex flex-1 flex-col items-center justify-center px-6 text-center"><h1 className="text-3xl font-semibold text-zinc-950">Order not found</h1><p className="mt-3 text-zinc-600">We could not find this order reference.</p><Link href="/" className="mt-6 rounded-full bg-emerald-800 px-6 py-3 text-sm font-semibold text-white">Back to shop</Link></main><Footer /></div>
  );
}