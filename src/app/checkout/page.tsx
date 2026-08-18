"use client";

import type React from "react";
import { useCart } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useState } from "react";
import Link from "next/link";
import { Elements } from "@stripe/react-stripe-js";
import { getStripe } from "@/lib/stripe-client";
import CheckoutPaymentForm from "@/components/CheckoutPaymentForm";

type Step = "details" | "payment";

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const [step, setStep] = useState<Step>("details");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [country, setCountry] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  const inputClass =
    "w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500";

  async function handleCreateOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (items.length === 0) {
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
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity,
          })),
          email,
          phone,
          shippingAddress: { street, city, region, country, postalCode },
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.orderId) {
        throw new Error(data.error || "Unable to place your order right now.");
      }

      if (!data.clientSecret) {
        throw new Error(
          "Payment could not be set up. The store's payment configuration may be incomplete.",
        );
      }

      setOrderId(data.orderId);
      setClientSecret(data.clientSecret);
      setStep("payment");
    } catch (caughtError) {
      console.error("Checkout error:", caughtError);
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to place your order right now.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handlePaymentSuccess() {
    clearCart();
    window.location.assign(`/orders/${orderId}`);
  }

  if (items.length === 0 && step === "details") {
    return (
      <div className="flex min-h-screen flex-col bg-zinc-50">
        <Header />
        <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-20">
          <div className="rounded-[2rem] border border-zinc-200 bg-white p-10 text-center shadow-sm">
            <p className="text-xs uppercase tracking-[0.35em] text-emerald-600">Checkout</p>
            <h1 className="mt-3 text-3xl font-semibold text-zinc-950">Your cart is empty</h1>
            <p className="mt-3 text-zinc-600">
              Add a few pieces and come back here when you are ready.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-[1.5rem] bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Continue shopping
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <Header />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.35em] text-emerald-600">Checkout</p>
          <h1 className="mt-2 text-4xl font-semibold text-zinc-950">
            {step === "details" ? "Shipping details" : "Payment"}
          </h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {step === "details" ? (
              <form
                onSubmit={handleCreateOrder}
                className="space-y-4 rounded-[2rem] border border-zinc-200 bg-white p-8 shadow-sm"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    required
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                <input
                  type="text"
                  placeholder="Street address"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className={inputClass}
                  required
                />
                <div className="grid gap-4 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={inputClass}
                    required
                  />
                  <input
                    type="text"
                    placeholder="State / Region"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className={inputClass}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Postal code"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                <input
                  type="text"
                  placeholder="Country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={inputClass}
                  required
                />

                {error ? (
                  <p className="rounded-[1.25rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-[1.5rem] bg-emerald-700 px-6 py-4 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                >
                  {loading ? "Preparing checkout..." : "Continue to payment"}
                </button>
              </form>
            ) : clientSecret && orderId ? (
              <div className="rounded-[2rem] border border-zinc-200 bg-white p-8 shadow-sm">
                <Elements stripe={getStripe()} options={{ clientSecret }}>
                  <CheckoutPaymentForm orderId={orderId} onSuccess={handlePaymentSuccess} />
                </Elements>
              </div>
            ) : null}
          </div>

          <div className="h-fit rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-zinc-950">Order summary</h2>
            <div className="mb-4 space-y-3 border-b border-zinc-100 pb-4 text-sm">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span className="text-zinc-700">
                    {item.product.name} x{item.quantity}
                  </span>
                  <span className="font-medium text-zinc-950">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-base font-semibold text-zinc-950">
              <span>Total</span>
              <span>${total().toFixed(2)}</span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
