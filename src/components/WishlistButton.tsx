"use client";

import { Heart } from "lucide-react";
import type { Product } from "@/lib/data";
import { useWishlist } from "@/lib/wishlist";

export default function WishlistButton({ product }: { product: Product }) {
  const isSaved = useWishlist((state) => state.has(product.id));
  const toggle = useWishlist((state) => state.toggle);

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
      onClick={() => toggle(product)}
      className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition ${isSaved ? "border-rose-200 bg-rose-50 text-rose-800" : "border-[#173a2a]/20 bg-white text-[#173a2a] hover:bg-[#edf1eb]"}`}
    >
      <Heart className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
      {isSaved ? "Saved to wishlist" : "Save to wishlist"}
    </button>
  );
}
