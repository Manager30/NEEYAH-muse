"use client";

import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "./AddToCartButton";

type Product = any;

export default function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <motion.article whileHover={{ y: -6 }} className={compact ? "overflow-hidden rounded-md bg-white p-2" : "overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-lg"}>
        <div className={compact ? "aspect-4/3 bg-zinc-100 rounded-md overflow-hidden" : "aspect-4/5 bg-zinc-100 overflow-hidden"}>
          <Image
            src={product.images?.[0] ?? "/images/placeholder.svg"}
            alt={product.name}
            width={compact ? 400 : 400}
            height={compact ? 300 : 500}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          />
        </div>

        <div className={compact ? "mt-2 flex items-center justify-between" : "p-5"}>
          {compact ? (
            <>
              <div>
                <div className="text-sm font-medium">{product.name}</div>
                <div className="text-xs text-zinc-500">${product.price}</div>
              </div>
              <div className="ml-3">
                <AddToCartButton product={product as any} variant="pill" />
              </div>
            </>
          ) : (
            <>
              <div className="text-base font-semibold text-(--foreground)">{product.name}</div>
              <div className="mt-2 flex items-center justify-between gap-4">
                <div className="text-sm text-zinc-500">{product.brand}</div>
                <div className="ml-3">
                  <AddToCartButton product={product as any} variant="pill" />
                </div>
              </div>
              {product.compareAtPrice ? <div className="text-xs text-zinc-400 line-through mt-1">${product.compareAtPrice}</div> : null}
              <div className="mt-3 text-sm text-zinc-600">{product.variants?.[0]?.stock ?? 0} in stock · {product.variants?.length ?? 1} size{product.variants && product.variants.length > 1 ? 's' : ''}</div>
              <div className="mt-4 flex flex-wrap gap-2">{product.tags?.slice(0, 3).map((tag: string) => (<span key={tag} className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">{tag}</span>))}</div>
            </>
          )}
        </div>
      </motion.article>
    </Link>
  );
}
