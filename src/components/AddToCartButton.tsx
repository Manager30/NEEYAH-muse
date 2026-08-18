"use client";

import { useCart } from "@/lib/cart";
import { Product } from "@/lib/data";
import { useState } from "react";

export default function AddToCartButton({
  product,
  variant = "default",
}: {
  product: Product;
  variant?: "default" | "pill";
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const base =
    "inline-flex items-center justify-center font-semibold transition-transform";
  const pillClasses =
    "rounded-full bg-emerald-700 px-4 py-2 text-white shadow-md hover:scale-105 hover:bg-emerald-800 transform";
  const defaultClasses =
    "w-full bg-emerald-700 text-white py-3 rounded-[1.25rem] font-medium hover:bg-emerald-800 transition mb-4";

  if (variant === "pill") {
    return (
      <button onClick={handleAdd} className={`${base} ${pillClasses}`}>
        {added ? "Added" : `$${product.price.toFixed(2)} - Add to Cart`}
      </button>
    );
  }

  return (
    <button onClick={handleAdd} className={defaultClasses}>
      {added ? "Added to Cart" : "Add to Cart"}
    </button>
  );
}
