"use client";

import { useCart } from "@/lib/cart";
import { Product } from "@/lib/data";
import { useState } from "react";

export default function AddToCartButton({
  product,
  variant = "default",
  cartVariant,
}: {
  product: Product;
  variant?: "default" | "pill";
  cartVariant?: { id?: string; size?: string; color?: string };
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const quickVariant = cartVariant ?? product.variants?.find((item) => item.stock > 0);
  const selectedVariantStock = cartVariant
    ? product.variants?.find((item) => (cartVariant.id ? item.id === cartVariant.id : true) && (!cartVariant.size || item.size === cartVariant.size) && (!cartVariant.color || item.color === cartVariant.color))?.stock
    : undefined;
  const stock = selectedVariantStock ?? (product.variants?.length
    ? product.variants.reduce((total, item) => total + item.stock, 0)
    : product.stock ?? 0);
  const price = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(product.price);

  const handleAdd = () => {
    if (stock < 1) return;
    addItem(product, 1, quickVariant ? { id: quickVariant.id, size: quickVariant.size, color: quickVariant.color } : undefined);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const base =
    "inline-flex items-center justify-center font-semibold transition-transform";
  const pillClasses =
    "rounded-full bg-emerald-700 px-3 py-2 text-xs text-white shadow-md transition hover:scale-105 hover:bg-emerald-800 sm:px-4 sm:text-sm";
  const defaultClasses =
    "mb-4 w-full rounded-2xl bg-emerald-700 py-3 font-medium text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50";

  if (variant === "pill") {
    return (
      <button type="button" onClick={handleAdd} disabled={stock < 1} className={`${base} ${pillClasses} disabled:cursor-not-allowed disabled:opacity-50`} aria-label={stock < 1 ? `${product.name} is out of stock` : `Add ${product.name} to cart`}>
        {stock < 1 ? "Sold out" : added ? "Added" : "Add to bag"}
      </button>
    );
  }

  return (
    <button type="button" onClick={handleAdd} disabled={stock < 1} className={defaultClasses}>
      {stock < 1 ? "Sold out" : added ? "Added to Cart" : `Add to Cart · ${price}`}
    </button>
  );
}
