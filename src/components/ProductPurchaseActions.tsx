"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Product, Variant } from "@/lib/data";
import { useCart } from "@/lib/cart";

export default function ProductPurchaseActions({ product }: { product: Product }) {
  const router = useRouter();
  const addItem = useCart((state) => state.addItem);
  const [variantId, setVariantId] = useState(product.variants?.length === 1 ? product.variants[0].id : "");
  const [message, setMessage] = useState("");
  const variants = product.variants ?? [];
  const selected = variants.find((item) => item.id === variantId);
  const needsChoice = variants.length > 0;
  const stock = needsChoice
    ? selected?.stock ?? variants.reduce((sum, item) => sum + item.stock, 0)
    : product.stock ?? 0;

  function add(goToCheckout: boolean) {
    if (needsChoice && !selected) {
      setMessage("Choose an option before adding this item to your bag.");
      return;
    }
    if (stock < 1) {
      setMessage("This option is currently sold out.");
      return;
    }
    const cartVariant = selected ? { id: selected.id, size: selected.size, color: selected.color } : undefined;
    addItem(product, 1, cartVariant);
    setMessage("Added to your bag.");
    if (goToCheckout) router.push("/checkout");
  }

  function optionLabel(variant: Variant) {
    return [variant.size, variant.color].filter(Boolean).join(" · ") || variant.sku || "Option";
  }

  return (
    <div className="space-y-3">
      {variants.length > 0 ? (
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>{variants.some((item) => item.size) ? "Size / option" : "Select option"}</span>
          <select value={variantId} onChange={(event) => { setVariantId(event.target.value); setMessage(""); }} required={needsChoice} className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-700">
            <option value="">{needsChoice ? "Choose an option" : optionLabel(variants[0])}</option>
            {variants.map((item) => <option key={item.id} value={item.id} disabled={item.stock < 1}>{optionLabel(item)}{item.stock < 1 ? " — sold out" : ` — ${item.stock} available`}</option>)}
          </select>
        </label>
      ) : null}
      {message ? <p role="status" className="text-sm text-emerald-800">{message}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={() => add(false)} disabled={stock < 1} className="rounded-full bg-emerald-800 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50">{stock < 1 ? "Sold out" : "Add to bag"}</button>
        <button type="button" onClick={() => add(true)} disabled={stock < 1} className="rounded-full border border-emerald-900/20 px-5 py-3.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50">Buy now</button>
      </div>
    </div>
  );
}