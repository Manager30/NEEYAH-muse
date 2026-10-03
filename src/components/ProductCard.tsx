"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/data";
import AddToCartButton from "./AddToCartButton";

function formatNaira(price: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(price);
}

export default function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  return (
    <motion.article whileHover={{ y: -5 }} className={`group overflow-hidden bg-white ${compact ? "rounded-2xl p-2" : "rounded-3xl border border-zinc-200 shadow-sm transition hover:shadow-lg"}`}>
      <Link href={`/products/${product.slug}`} className="block">
        <div className={`relative overflow-hidden bg-zinc-100 ${compact ? "aspect-4/3 rounded-xl" : "aspect-4/5"}`}>
          <Image
            src={product.images?.[0] ?? "/images/placeholder.svg"}
            alt={product.name}
            fill
            sizes={compact ? "(max-width: 768px) 50vw, 25vw" : "(max-width: 768px) 100vw, 33vw"}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      </Link>
      <div className={compact ? "mt-3" : "p-4 sm:p-5"}>
        <Link href={`/products/${product.slug}`} className="block truncate text-sm font-semibold text-(--foreground) hover:underline">
          {product.name}
        </Link>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-xs text-zinc-500">{product.brand ?? product.category}</span>
          <span className="whitespace-nowrap text-sm font-semibold text-zinc-900">{formatNaira(product.price)}</span>
        </div>
        {!compact ? <div className="mt-3 text-xs text-zinc-500">{product.stock ?? 0} in stock</div> : null}
        <div className="mt-3 flex justify-end">
          <AddToCartButton product={product} variant="pill" />
        </div>
        {!compact && product.tags?.length ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {product.tags.slice(0, 3).map((tag) => <span key={tag} className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">{tag}</span>)}
          </div>
        ) : null}
      </div>
    </motion.article>
  );
}