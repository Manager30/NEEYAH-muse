"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight, BadgeCheck, Globe2, Sparkles } from "lucide-react";
import type { Category, Product } from "@/lib/data";
import AddToCartButton from "@/components/AddToCartButton";
import CategoryCard from "@/components/CategoryCard";
import SafeImage from "@/components/SafeImage";

const CURATED_LIMIT = 16;

function formatNaira(price: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function Hero({
  products,
  categories,
  categoryCounts,
}: {
  products: Product[];
  categories: Category[];
  categoryCounts: Record<string, number>;
}) {
  const curatedProducts: Product[] = [];
  const seenCategories = new Set<string>();

  // Pass 1: one product per category
  for (const product of products) {
    if (curatedProducts.length >= CURATED_LIMIT) break;
    if (!seenCategories.has(product.category)) {
      curatedProducts.push(product);
      seenCategories.add(product.category);
    }
  }

  // Pass 2: fill remaining slots with anything not already picked
  const pickedIds = new Set(curatedProducts.map((p) => p.id));
  for (const product of products) {
    if (curatedProducts.length >= CURATED_LIMIT) break;
    if (!pickedIds.has(product.id)) {
      curatedProducts.push(product);
      pickedIds.add(product.id);
    }
  }

  return (
    <section className="relative isolate overflow-hidden bg-[#f5f1e9] text-[#17251e]">
      <div className="pointer-events-none absolute -left-32 top-24 -z-10 h-96 w-96 rounded-full bg-[#d9e4d7] blur-3xl" />
      <div className="pointer-events-none absolute -right-28 top-0 -z-10 h-136 w-136 rounded-full bg-[#e9d9c8] blur-3xl" />

      <div className="mx-auto max-w-360 px-5 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <div className="relative z-10 py-4 lg:py-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#17251e]/15 bg-white/70 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.24em] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#a46a38]" />
              NEEYAH MUSE · THE GLOBAL EDIT
            </div>
            <h1 className="mt-7 max-w-2xl font-(family-name:--font-display) text-[2.85rem] font-medium leading-[1.04] tracking-tighter sm:text-6xl lg:text-[4.65rem]">
              Your style, <span className="italic text-[#8b5a36]">beautifully</span> considered.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-[#526057] sm:text-lg sm:leading-8">
              A thoughtful edit of fashion and everyday pieces, chosen to bring a little more meaning to getting dressed.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#hero-edit" className="inline-flex items-center gap-3 rounded-full bg-[#173a2a] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#173a2a]/15 transition hover:-translate-y-0.5 hover:bg-[#24543d]">
                Discover the edit <ArrowDown className="h-4 w-4" />
              </a>
              <a href="#shop-categories" className="inline-flex items-center gap-2 rounded-full border border-[#17251e]/20 bg-white/40 px-6 py-3.5 text-sm font-semibold transition hover:bg-white/80">
                Explore collections <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-10 grid max-w-xl grid-cols-2 gap-3 border-t border-[#17251e]/15 pt-6 sm:grid-cols-3 sm:gap-5">
              <span className="inline-flex items-center gap-2 text-[11px] font-medium leading-5 text-[#526057]"><BadgeCheck className="h-4 w-4 shrink-0 text-[#8b5a36]" /> Thoughtfully selected</span>
              <span className="inline-flex items-center gap-2 text-[11px] font-medium leading-5 text-[#526057]"><Globe2 className="h-4 w-4 shrink-0 text-[#8b5a36]" /> Worldwide delivery</span>
              <span className="inline-flex items-center gap-2 text-[11px] font-medium leading-5 text-[#526057]">₦ Secure Paystack checkout</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-162.5 lg:max-w-none">
            <div className="absolute -right-3 -top-3 h-28 w-28 rounded-full bg-[#d8b99b]/50 blur-2xl sm:-right-6 sm:-top-6 sm:h-40 sm:w-40" />
            <div className="relative min-h-97.5 overflow-hidden rounded-4xl bg-[#173a2a] p-6 text-[#f8f5ee] shadow-[0_30px_80px_-35px_rgba(23,58,42,0.55)] sm:min-h-120 sm:rounded-[2.6rem] sm:p-10 lg:min-h-130">
              <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/10 sm:h-108 sm:w-108" />
              <div className="absolute -right-8 top-10 h-52 w-52 rounded-full bg-[#d6b590]/15 blur-3xl sm:right-4 sm:top-8 sm:h-72 sm:w-72" />
              <div className="absolute -bottom-28 -left-16 h-72 w-72 rounded-full border border-[#ead9c0]/20 sm:-bottom-40 sm:-left-20 sm:h-104 sm:w-104" />

              <div className="relative z-10 flex h-full min-h-85.5 flex-col justify-between sm:min-h-100">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:text-[10px]">A wardrobe with a point of view</span>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 bg-white/5"><Sparkles className="h-4 w-4 text-[#e4c5a5]" /></span>
                </div>

                <div className="relative py-8 sm:py-10">
                  <div className="absolute left-[43%] top-1/2 h-40 w-40 -translate-y-1/2 rounded-full border border-[#e4c5a5]/25 sm:h-56 sm:w-56" />
                  <p className="relative max-w-md font-(family-name:--font-display) text-4xl font-medium leading-[1.08] tracking-[-0.04em] sm:text-6xl">
                    Find your own <span className="italic text-[#e4c5a5]">kind of</span> lovely.
                  </p>
                  <p className="relative mt-4 max-w-xs text-sm leading-6 text-white/70 sm:text-base">Pieces that feel like you, wherever the day takes you.</p>
                </div>

                <div className="relative flex flex-col gap-4 border-t border-white/15 pt-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#e4c5a5]">The NEEYAH MUSE edit</p>
                    <p className="mt-1 font-(family-name:--font-display) text-2xl italic sm:text-3xl">Curated for you.</p>
                  </div>
                  <Link href="#hero-edit" className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 px-4 py-2.5 text-xs font-semibold transition hover:bg-white hover:text-[#173a2a]">
                    Meet your new favorites <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-4 right-5 hidden rounded-full border border-[#17251e]/10 bg-[#fffdf8] px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#526057] shadow-lg sm:block sm:right-10">
              Thoughtfully chosen · Made to be yours
            </div>
          </div>
        </div>

        <div id="hero-edit" className="mt-20 scroll-mt-8 sm:mt-28">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8b5a36]">A little inspiration, just for you</p>
              <h2 className="mt-2 font-(family-name:--font-display) text-3xl font-medium tracking-tight sm:text-4xl">Curated for you</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#526057]">Pieces with personality, picked to make everyday dressing feel special.</p>
            </div>
            <Link href="#shop-categories" className="hidden items-center gap-2 text-sm font-semibold transition hover:text-[#8b5a36] sm:flex">Browse collections <ArrowUpRight className="h-4 w-4" /></Link>
          </div>

          {curatedProducts.length ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {curatedProducts.map((product, index) => (
                <article key={product.id} className="group overflow-hidden rounded-[1.6rem] border border-[#17251e]/10 bg-[#fffdf8]/80 p-2 shadow-[0_8px_30px_-20px_rgba(23,37,30,0.35)] transition duration-300 hover:-translate-y-1 hover:border-[#8b5a36]/30 hover:shadow-[0_24px_50px_-24px_rgba(23,37,30,0.3)] sm:rounded-[1.9rem] sm:p-3">
                  <Link href={`/products/${product.slug}`} className="block">
                    <div className="relative aspect-[0.82] overflow-hidden rounded-[1.2rem] bg-[#ebe7df] sm:rounded-[1.45rem]">
                      {product.images?.[0] ? <SafeImage src={product.images[0]} alt={product.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" /> : <div className="absolute inset-0 grid place-items-center p-4 text-center text-xs text-[#526057]">Image not available</div>}
                      <span className="absolute left-2 top-2 rounded-full border border-white/70 bg-[#fffdf8]/95 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.14em] text-[#173a2a] backdrop-blur sm:left-3 sm:top-3 sm:text-[9px]">{product.tags?.some((tag) => tag.toLowerCase() === "limited-drop") ? "Limited drop" : product.newArrival ? "New arrival" : "Muse pick"}</span>
                      <span className="absolute bottom-3 right-3 grid h-9 w-9 translate-y-2 place-items-center rounded-full bg-[#fffdf8]/95 text-[#173a2a] opacity-0 shadow-md transition duration-300 group-hover:translate-y-0 group-hover:opacity-100"><ArrowUpRight className="h-4 w-4" /></span>
                    </div>
                  </Link>
                  <div className="px-1 pb-1 pt-3 sm:px-2 sm:pt-4">
                    <Link href={`/products/${product.slug}`} className="line-clamp-1 text-xs font-semibold text-[#17251e] hover:underline sm:text-sm">{product.name}</Link>
                    <div className="mt-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <span className="text-xs font-semibold text-[#8b5a36] sm:text-sm">{formatNaira(product.price)}</span>
                      <AddToCartButton product={product} variant="pill" />
                    </div>
                  </div>
                  <span className="sr-only">Curated piece {index + 1}</span>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-4xl border border-dashed border-[#17251e]/20 bg-white/50 p-10 text-center">
              <p className="font-(family-name:--font-display) text-2xl">Your edit starts here.</p>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#526057]">New pieces are on their way. Explore the collections to find something you love.</p>
              <Link href="#shop-categories" className="mt-5 inline-flex rounded-full bg-[#173a2a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24543d]">Explore collections</Link>
            </div>
          )}
        </div>

        <div id="shop-categories" className="mt-16 scroll-mt-8 border-t border-[#17251e]/15 pt-8">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8b5a36]">Shop by collection</p>
              <h2 className="mt-2 font-(family-name:--font-display) text-2xl font-medium sm:text-3xl">A little something for every story</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {categories.filter((category) => (categoryCounts[category.slug.toLowerCase()] ?? categoryCounts[category.slug] ?? 0) > 0).map((category) => {
              const categoryProduct = products.find((product) => product.category.toLowerCase() === category.slug.toLowerCase() && product.images?.[0]);
              return (
                <CategoryCard
                  key={category.id}
                  title={category.name}
                  href={`/categories/${category.slug}`}
                  image={category.bannerImage || categoryProduct?.images?.[0]}
                  subtitle={category.description}
                  count={categoryCounts[category.slug.toLowerCase()] ?? categoryCounts[category.slug] ?? 0}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}