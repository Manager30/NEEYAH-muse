"use client";

import { useCart } from "@/lib/cart";
import { ShoppingBag, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function CartDrawer() {
  const [open, setOpen] = useState(false);
  const { items, total, removeItem, updateQuantity } = useCart();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setHydrated(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (!hydrated) return null;

  return (
    <>
      <button onClick={() => setOpen(true)} className="relative">
        <ShoppingBag className="h-5 w-5" />
        {items.length > 0 && (
          <span className="absolute -top-2 -right-2 text-xs bg-(--accent) text-white rounded-full w-4 h-4 flex items-center justify-center">
            {items.length}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="fixed right-0 top-0 bottom-0 w-96 bg-white shadow-lg z-50 flex flex-col">
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="text-lg font-semibold">Cart</h2>
              <button onClick={() => setOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {items.length === 0 ? (
                <div className="text-sm text-zinc-500">Your cart is empty.</div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-3 border-b pb-4">
                    <Image
                      src={
                        item.product.images?.[0] ??
                        "/images/placeholder.svg"
                      }
                      alt={item.product.name}
                      width={64}
                      height={64}
                      className="h-16 w-16 object-cover rounded"
                    />
                    <div className="flex-1 text-sm">
                      <div className="font-medium">{item.product.name}</div>
                      <div className="text-zinc-500">${item.product.price}</div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              Math.max(1, item.quantity - 1),
                            )
                          }
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-xs text-zinc-500 hover:text-black mt-1"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t p-4 space-y-3">
                <div className="flex justify-between font-semibold">
                  <span>Total:</span>
                  <span>${total().toFixed(2)}</span>
                </div>
                <Link
                  href="/checkout"
                  className="block w-full bg-(--accent) text-white py-2 rounded-md text-sm font-medium text-center hover:opacity-90"
                >
                  Checkout
                </Link>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
