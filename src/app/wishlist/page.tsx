"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { useWishlist } from "@/lib/wishlist";
import Link from "next/link";
import { Heart } from "lucide-react";

export default function WishlistPage() {
  const products = useWishlist((state) => state.products);

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f1e9]">
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8b5a36]">Your saved edit</p>
        <h1 className="mt-2 font-(family-name:--font-display) text-4xl text-[#17251e] sm:text-5xl">Wishlist</h1>
        {products.length ? (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => <ProductCard key={product.id} product={product} compact />)}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-[#17251e]/20 bg-[#fffdf8]/80 p-12 text-center">
            <Heart className="mx-auto h-8 w-8 text-[#8b5a36]" />
            <h2 className="mt-4 font-semibold text-[#17251e]">Keep the pieces you love close.</h2>
            <p className="mt-2 text-sm text-[#58655d]">Save a product to your wishlist and it will appear here on this device.</p>
            <Link href="/" className="mt-5 inline-flex rounded-full bg-[#173a2a] px-5 py-3 text-sm font-semibold text-white">Discover the edit</Link>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
