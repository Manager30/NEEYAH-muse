"use client";

import { useCart } from "@/lib/cart";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
}

export default function CartDrawer() {
  const [open, setOpen] = useState(false);
  const { items, total, removeItem, updateQuantity } = useCart();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setHydrated(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!hydrated) return null;

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`Open bag${items.length ? `, ${items.length} products` : ""}`} className="relative grid h-10 w-10 place-items-center rounded-full text-[#17251e] transition hover:bg-[#173a2a]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173a2a]">
        <ShoppingBag aria-hidden="true" className="h-5 w-5" />
        {items.length > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#173a2a] px-1 text-[10px] font-bold text-white">
            {items.length}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close cart"
            className="fixed inset-0 z-50 cursor-default bg-[#101712]/55 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <section role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" className="fixed inset-y-0 right-0 z-60 flex w-full max-w-md flex-col border-l border-[#17251e]/10 bg-[#fffdf8] text-[#17251e] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#17251e]/10 bg-[#173a2a] px-5 py-5 text-white sm:px-6">
              <div><p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#e4c5a5]">NEEYAH MUSE</p><h2 id="cart-drawer-title" className="mt-1 font-(family-name:--font-display) text-2xl">Your bag <span className="text-base font-medium text-white/75">({items.length})</span></h2></div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close cart" className="grid h-10 w-10 place-items-center rounded-full text-white transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white">
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
              {items.length === 0 ? (
                <div className="flex h-full min-h-64 flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-9 w-9 text-[#8b5a36]" />
                  <p className="mt-4 font-semibold text-[#17251e]">Your bag is waiting for a favorite.</p>
                  <p className="mt-2 text-sm text-[#526057]">Explore the edit and find a piece made for you.</p>
                  <button type="button" onClick={() => setOpen(false)} className="mt-5 rounded-full bg-[#173a2a] px-5 py-3 text-sm font-semibold text-white hover:bg-[#24543d]">Continue shopping</button>
                </div>
              ) : (
                items.map((item) => (
                  <article key={item.id} className="flex gap-3 border-b border-[#17251e]/10 pb-4">
                    <Image
                      src={
                        item.product.images?.[0] ??
                        "/images/placeholder.svg"
                      }
                      alt={item.product.name}
                      width={64}
                      height={64}
                      className="h-20 w-16 shrink-0 rounded-xl border border-[#17251e]/10 bg-[#f0eee8] object-cover"
                    />
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="font-semibold leading-5 text-[#17251e]">{item.product.name}</p>
                      {item.variant?.size || item.variant?.color ? <p className="mt-1 text-xs font-medium text-[#526057]">{[item.variant.size, item.variant.color].filter(Boolean).join(" · ")}</p> : null}
                      <p className="mt-1 text-sm font-semibold text-[#70472e]">{formatNaira(item.product.price)}</p>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.product.name}`}
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              Math.max(1, item.quantity - 1),
                            )
                          }
                          className="grid h-8 w-8 place-items-center rounded-full border border-[#173a2a]/25 bg-white text-[#173a2a] hover:bg-[#edf1eb]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span aria-live="polite" className="min-w-6 text-center text-sm font-bold text-[#17251e]">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.product.name}`}
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="grid h-8 w-8 place-items-center rounded-full border border-[#173a2a]/25 bg-white text-[#173a2a] hover:bg-[#edf1eb]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6b3b35] underline underline-offset-2 hover:text-rose-900"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="space-y-4 border-t border-[#17251e]/15 bg-[#f5f3ed] p-5 sm:p-6">
                <div className="flex justify-between text-sm font-bold text-[#17251e]">
                  <span>Subtotal</span>
                  <span>{formatNaira(total())} <span className="text-xs font-semibold text-[#526057]">NGN</span></span>
                </div>
                <Link
                  href="/checkout"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#173a2a] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#24543d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173a2a]"
                >
                  Continue to checkout <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="text-center text-[10px] font-medium leading-4 text-[#526057]">Secure Paystack checkout · Prices confirmed against live stock</p>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
