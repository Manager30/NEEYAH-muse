import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import { getDB } from "@/lib/db";
import { ObjectId } from "mongodb";

type OrderItem = { productId: string; name: string; price: number; quantity: number };
type ShippingAddress = {
  street?: string;
  city?: string;
  region?: string;
  country?: string;
  postalCode?: string;
};
type OrderDoc = {
  _id?: string;
  email?: string;
  phone?: string;
  items?: OrderItem[];
  shippingAddress?: ShippingAddress;
  total?: number;
  status?: string;
  paymentStatus?: string;
  createdAt?: string;
};

function toIdFilter(id: string) {
  return ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-16 w-16 text-emerald-600" fill="none">
      <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="2" className="text-emerald-100" fill="currentColor" fillOpacity="0.1" />
      <path d="M15 24.5L21 30.5L33 17.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

export default async function OrderConfirmation({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  const db = await getDB();
  const ordersColl = (db as any).collection("orders");
  const order = (await ordersColl.findOne(toIdFilter(orderId))) as OrderDoc | null;

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col bg-zinc-50">
        <Header />
        <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-20 text-center">
          <h1 className="text-3xl font-semibold text-zinc-950">Order not found</h1>
          <p className="mt-3 text-zinc-600">
            We could not find an order with that ID.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-[1.5rem] bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Back to shop
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const isPaid = order.paymentStatus === "paid";
  const address = order.shippingAddress || {};
  const addressLine = [address.street, address.city, address.region, address.postalCode, address.country]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <Header />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
        <div className="rounded-[2rem] border border-zinc-200 bg-white p-10 shadow-sm">
          <div className="text-center">
            <div className="flex justify-center">
              <CheckIcon />
            </div>
            <p className="mt-4 text-xs uppercase tracking-[0.35em] text-emerald-600">
              {isPaid ? "Payment confirmed" : "Order received"}
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-zinc-950">Order Confirmed</h1>
            <p className="mt-2 text-sm text-zinc-500">
              Order ID: <span className="font-mono">#{orderId.slice(-10)}</span>
            </p>
            {!isPaid ? (
              <p className="mt-2 text-xs text-amber-600">
                Finalizing your payment confirmation - this usually takes just a moment.
              </p>
            ) : null}
          </div>

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                Order items
              </h2>
              <div className="mt-3 space-y-2">
                {(order.items || []).map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-zinc-700">
                      {item.name} x{item.quantity}
                    </span>
                    <span className="font-medium text-zinc-950">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-between border-t border-zinc-100 pt-4 text-base font-semibold text-zinc-950">
                <span>Total</span>
                <span>{formatCurrency(order.total || 0)}</span>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                Shipping to
              </h2>
              <div className="mt-3 space-y-1 text-sm text-zinc-700">
                <p>{order.email}</p>
                <p>{order.phone}</p>
                <p>{addressLine || "No address on file"}</p>
              </div>
            </div>
          </div>

          <div className="mt-10 rounded-[1.5rem] border border-zinc-100 bg-zinc-50 p-6">
            <h2 className="font-semibold text-zinc-950">What&apos;s next?</h2>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li>- We&apos;ve received your order</li>
              <li>- A confirmation email has been sent</li>
              <li>- Your order will be prepared for shipment</li>
              <li>- You&apos;ll receive tracking info shortly</li>
            </ul>
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/"
              className="inline-block rounded-[1.5rem] bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
