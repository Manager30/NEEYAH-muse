"use client";

import type React from "react";
import { useCart } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useState } from "react";
import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import { ArrowLeft, ArrowRight, Check, LockKeyhole, ShieldCheck, Sparkles, Truck } from "lucide-react";
import BackNavigation from "@/components/BackNavigation";

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
}

type CheckoutLine = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  variant?: { id?: string; size?: string; color?: string };
};

export default function CheckoutPage() {
  const { items, total, removeProducts } = useCart();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [country, setCountry] = useState("Nigeria");
  const [postalCode, setPostalCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [serverItems, setServerItems] = useState<CheckoutLine[] | null>(null);
  const amountToPay = serverTotal ?? total();

  const inputClass = "w-full rounded-2xl border border-[#e5e0d7] bg-[#fffefa] px-4 py-3.5 text-sm text-[#17251e] outline-none transition placeholder:text-[#9b9b91] focus:border-[#557563] focus:ring-4 focus:ring-[#173a2a]/10";

  async function handleCreateOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (paymentUrl) {
      window.location.assign(paymentUrl);
      return;
    }
    setLoading(true);
    setError(null);

    if (!items.length) {
      setError("Your cart is empty.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
            variant: item.variant,
          })),
          email,
          phone,
          shippingAddress: { street, city, region, country, postalCode },
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.authorizationUrl || typeof data.total !== "number") {
        if (Array.isArray(data.unavailableProductIds) && data.unavailableProductIds.length) {
          removeProducts(data.unavailableProductIds as string[]);
        }
        throw new Error(data.error || "We could not start secure payment.");
      }
      if (Math.round(data.total) !== Math.round(total())) {
        setPaymentUrl(data.authorizationUrl);
        setServerTotal(data.total);
        setServerItems(Array.isArray(data.items) ? data.items : null);
        setLoading(false);
        return;
      }
      window.location.assign(data.authorizationUrl);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Checkout is temporarily unavailable.");
      setLoading(false);
    }
  }

  if (!items.length) {
    return (
      <div className="flex min-h-screen flex-col bg-[#f5f1e9]"><Header />
        <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-5 py-16 sm:px-8">
          <div className="w-full rounded-[2.5rem] border border-[#17251e]/10 bg-[#fffdf8] px-6 py-14 text-center shadow-[0_30px_80px_-45px_rgba(23,37,30,0.3)] sm:px-12">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#edf1eb] text-[#173a2a]"><Sparkles className="h-6 w-6" /></div>
            <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#8b5a36]">Your NEEYAH MUSE bag</p>
            <h1 className="mt-3 font-(family-name:--font-display) text-4xl text-[#17251e] sm:text-5xl">A beautiful find is waiting.</h1>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#657068]">Choose something you love and we’ll have it ready for a secure, effortless checkout.</p>
            {error ? <p role="alert" className="mx-auto mt-5 max-w-lg rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
            <Link href="/" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#173a2a] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#24543d]"><ArrowLeft className="h-4 w-4" /> Continue shopping</Link>
          </div>
        </main><Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f1e9]"><Header />
      <main className="mx-auto w-full max-w-330 flex-1 px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
        <BackNavigation fallback="/" label="Back to shopping" preferFallback />
        <div className="mb-8 mt-6 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div><p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#8b5a36]"><Sparkles className="h-3.5 w-3.5" /> Almost yours</p><h1 className="mt-2 font-(family-name:--font-display) text-4xl tracking-tight text-[#17251e] sm:text-5xl">A lovely choice.</h1><p className="mt-3 text-sm text-[#657068]">Complete your details and we’ll take care of the rest.</p></div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#173a2a]/10 bg-[#fffdf8] px-4 py-2.5 text-xs font-semibold text-[#173a2a] shadow-sm"><LockKeyhole className="h-3.5 w-3.5" /> Secure Paystack · NGN</div>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
          <form onSubmit={handleCreateOrder} className="space-y-8 rounded-4xl border border-[#17251e]/10 bg-[#fffdf8] p-5 shadow-[0_22px_60px_-42px_rgba(23,37,30,0.35)] sm:p-8 lg:p-10">
            <section>
              <div className="mb-5 flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#edf1eb] text-xs font-bold text-[#173a2a]">01</span><div><h2 className="text-base font-semibold text-[#17251e]">Your contact details</h2><p className="mt-1 text-xs leading-5 text-[#778078]">We’ll use these details for order updates and delivery.</p></div></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-xs font-semibold text-[#34443b]"><span>Email address</span><input type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} required /></label>
                <label className="space-y-2 text-xs font-semibold text-[#34443b]"><span>Phone number</span><input type="tel" autoComplete="tel" placeholder="+234 800 000 0000" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} required /></label>
              </div>
            </section>
            <section>
              <div className="mb-5 flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#edf1eb] text-xs font-bold text-[#173a2a]">02</span><div><h2 className="text-base font-semibold text-[#17251e]">Delivery address</h2><p className="mt-1 text-xs leading-5 text-[#778078]">Where should we send your NEEYAH MUSE finds?</p></div></div>
              <div className="grid gap-4">
                <label className="space-y-2 text-xs font-semibold text-[#34443b]"><span>Street address</span><input autoComplete="street-address" placeholder="House number and street" value={street} onChange={(e) => setStreet(e.target.value)} className={inputClass} required /></label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-xs font-semibold text-[#34443b]"><span>City</span><input autoComplete="address-level2" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className={inputClass} required /></label>
                  <label className="space-y-2 text-xs font-semibold text-[#34443b]"><span>State / Region</span><input autoComplete="address-level1" placeholder="State" value={region} onChange={(e) => setRegion(e.target.value)} className={inputClass} required /></label>
                  <label className="space-y-2 text-xs font-semibold text-[#34443b]"><span>Postal code</span><input autoComplete="postal-code" placeholder="Postal code" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className={inputClass} required /></label>
                  <label className="space-y-2 text-xs font-semibold text-[#34443b]"><span>Country</span><input autoComplete="country-name" value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass} required /></label>
                </div>
              </div>
            </section>
            {serverTotal !== null ? <div role="status" className="rounded-2xl border border-[#c59b67]/35 bg-[#fbf3e7] p-4 text-sm text-[#57452f]"><p className="font-semibold">Your catalog total has been refreshed.</p><p className="mt-1 text-xs leading-5">The live catalog price differs from the saved cart estimate. Review the updated total of <strong>{formatNaira(serverTotal)}</strong>, then continue to Paystack.</p></div> : null}
            {error ? <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
            <div className="flex gap-3 rounded-2xl bg-[#edf1eb] p-4 text-xs leading-5 text-[#526057]"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#173a2a]" /><p>You’ll continue to Paystack’s secure hosted payment page. Your card and bank details are never stored by this store. Payments are currently in test mode.</p></div>
            <button type="submit" disabled={loading} className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#173a2a] px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-[#173a2a]/15 transition hover:-translate-y-0.5 hover:bg-[#24543d] disabled:cursor-wait disabled:opacity-60">{loading ? "Connecting securely…" : paymentUrl ? `Continue to Paystack · ${formatNaira(amountToPay)}` : `Pay ${formatNaira(amountToPay)} securely`}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></button>
            <p className="text-center text-[10px] text-[#8a908a]">By continuing, you agree to complete payment through Paystack.</p>
          </form>

          <aside className="h-fit overflow-hidden rounded-4xl border border-[#17251e]/10 bg-[#fffdf8] shadow-[0_22px_60px_-42px_rgba(23,37,30,0.35)] lg:sticky lg:top-6">
            <div className="bg-[#173a2a] p-5 text-white sm:p-6"><p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#e4c5a5]">Your NEEYAH MUSE edit</p><h2 className="mt-1 font-(family-name:--font-display) text-2xl">Order summary</h2></div>
            <div className="p-5 sm:p-6">
            <div className="mt-5 space-y-4">
              {serverItems ? serverItems.map((line) => {
                const product = items.find((item) => item.product.id === line.productId)?.product;
                return (
                  <div key={`${line.productId}:${line.variant?.id ?? line.variant?.size ?? line.variant?.color ?? ""}`} className="flex gap-3">
                    <div className="relative h-18 w-14 shrink-0 overflow-hidden rounded-xl bg-[#ebe7df]">
                      {product?.images?.[0] ? <SafeImage src={product.images[0]} alt={line.name} fill sizes="56px" className="object-cover" /> : null}
                    </div>
                    <div className="min-w-0 flex-1"><p className="line-clamp-2 text-xs font-semibold leading-5 text-[#17251e]">{line.name}</p>{line.variant?.size || line.variant?.color ? <p className="mt-1 text-[10px] text-[#778078]">{[line.variant.size, line.variant.color].filter(Boolean).join(" · ")}</p> : null}<p className="mt-1 text-[10px] text-[#778078]">Qty {line.quantity}</p></div>
                    <span className="whitespace-nowrap text-xs font-semibold text-[#17251e]">{formatNaira(line.price * line.quantity)}</span>
                  </div>
                );
              }) : items.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="relative h-18 w-14 shrink-0 overflow-hidden rounded-xl bg-[#ebe7df]">
                    {item.product.images?.[0] ? <SafeImage src={item.product.images[0]} alt={item.product.name} fill sizes="56px" className="object-cover" /> : null}
                  </div>
                  <div className="min-w-0 flex-1"><p className="line-clamp-2 text-xs font-semibold leading-5 text-[#17251e]">{item.product.name}</p>{item.variant?.size || item.variant?.color ? <p className="mt-1 text-[10px] text-[#778078]">{[item.variant.size, item.variant.color].filter(Boolean).join(" · ")}</p> : null}<p className="mt-1 text-[10px] text-[#778078]">Qty {item.quantity}</p></div>
                  <span className="whitespace-nowrap text-xs font-semibold text-[#17251e]">{formatNaira(item.product.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-3 border-t border-[#17251e]/10 pt-5 text-xs"><div className="flex items-center justify-between text-[#68736b]"><span className="inline-flex items-center gap-2"><Truck className="h-3.5 w-3.5" /> Delivery</span><span>Arranged after order</span></div><div className="flex items-center justify-between border-t border-[#17251e]/10 pt-4 text-base font-semibold text-[#17251e]"><span>Total · NGN</span><span>{formatNaira(amountToPay)}</span></div></div>
            {serverTotal !== null ? <p className="mt-2 text-[10px] leading-4 text-[#8b5a36]">Updated from current catalog prices. Confirm above to continue.</p> : null}
            <div className="mt-5 rounded-2xl border border-[#17251e]/8 bg-[#f5f4ef] p-3.5"><p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#34443b]"><Check className="h-3.5 w-3.5 text-[#8b5a36]" /> Secure order protection</p><p className="mt-1.5 text-[10px] leading-4 text-[#778078]">Stock and current product prices are verified by our server before payment begins.</p></div>
            </div>
          </aside>
        </div>
      </main><Footer />
    </div>
  );
}