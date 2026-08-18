"use client";

import { motion } from "framer-motion";
import { Sparkles, ShieldCheck, Globe, Star, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";

const categoryImages: Record<string, string[]> = {
  abaya: [
    "https://i.pinimg.com/1200x/8e/10/53/8e1053f27554f87ff93ac85fad4c4ee7.jpg",
    "https://i.pinimg.com/1200x/1e/f4/4d/1ef44d021fe3a87068a47674602d9a57.jpg",
    "https://i.pinimg.com/736x/88/9a/03/889a03a4198aef87fcd0df5ca4bc6b20.jpg",
    "https://i.pinimg.com/1200x/e1/f4/ca/e1f4ca859888b8a4f426d08fb05cb1d3.jpg",
    "https://i.pinimg.com/736x/9a/ba/4d/9aba4d31697dfede85142d9980584f62.jpg",
    "https://i.pinimg.com/1200x/7f/18/f3/7f18f33ae0e8fd4bf53801ad77cae56a.jpg",
  ],
  "luxury-lace": [
    "https://i.pinimg.com/1200x/be/41/33/be4133f650eeca20bdc8b9e010d9a2ea.jpg",
    "https://i.pinimg.com/1200x/bd/45/60/bd456076a0a82bda112b4cfa65f9945a.jpg",
    "https://i.pinimg.com/1200x/52/33/26/523326ea59dedb1ea0b79384c99292c7.jpg",
  ],
  sneakers: [
    "https://i.pinimg.com/1200x/dd/61/0b/dd610bafcc55fe883290b51596c84edf.jpg",
    "https://i.pinimg.com/736x/41/cb/d3/41cbd322810824f13709bd661b8f7c22.jpg",
    "https://i.pinimg.com/736x/b7/b9/fc/b7b9fc76abab4194fa98cd1532672f4e.jpg",
  ],
  foreign: [
    "https://i.pinimg.com/1200x/b1/2d/dd/b12ddd7f5e47d9f735680624c352b0e5.jpg",
    "https://i.pinimg.com/originals/c4/86/84/c486849ccfb923aab827f9ce6925e0a3.png",
    "https://i.pinimg.com/736x/37/3a/25/373a259df6023e851cf6d2d64aea1872.jpg",
  ],
  jewelry: [
    "https://i.pinimg.com/736x/14/48/5e/14485e6eee9fecdfc3911f3c2da69d40.jpg",
    "https://i.pinimg.com/736x/da/91/4a/da914a0aac7ad2a9b7d076a89632b4f1.jpg",
    "https://i.pinimg.com/736x/c5/a2/45/c5a2450331a3c65261238fbc46e4c07d.jpg",
  ],
  bags: [
    "https://i.pinimg.com/originals/1e/39/36/1e3936cc5d62e4538be05bbd91c2c17c.png",
    "https://i.pinimg.com/736x/81/22/b7/8122b7f93966ac5c996b0bb6d25b6330.jpg",
  ],
  watches: [
    "https://i.pinimg.com/736x/99/a4/c4/99a4c4728e1629da8fd4149687e17b05.jpg",
    "https://i.pinimg.com/736x/23/02/55/230255c463180694b377d9aaa29755f7.jpg",
    "https://i.pinimg.com/1200x/a0/33/da/a033dadb2b4d654344df208572a5e9c3.jpg",
  ],
  new: [
    "https://i.pinimg.com/1200x/e7/17/be/e717be19be72d0c26de21eaaa66eb8a6.jpg",
  ],
  hijab: [
    "https://i.pinimg.com/736x/fc/59/a2/fc59a2fa645ed2b01280a5017ae606a8.jpg",
    "https://i.pinimg.com/1200x/4b/8a/8e/4b8a8ea2ef044bc6ac8a4867689c34ca.jpg",
    "https://i.pinimg.com/736x/e1/28/f7/e128f708ecf66357cff549c6d21cc5a2.jpg",
  ],
  "jersey-scarf": [
    "https://i.pinimg.com/736x/50/25/88/50258806de94ff62936ae9602830ebca.jpg",
    "https://i.pinimg.com/1200x/3c/78/76/3c78767eff5ce400ada4a9f7eab3465a.jpg",
    "https://i.pinimg.com/736x/f9/18/5a/f9185a74b9bf5c137430f58eaa6c9056.jpg",
    "https://i.pinimg.com/1200x/8a/ba/d8/8abad815f0580b9fe761c0d03cdb4902.jpg",
  ],
  accessories: [
    "https://i.pinimg.com/736x/27/f7/99/27f7994460f4295907b19bd9d27a8e39.jpg",
    "https://i.pinimg.com/736x/18/7e/8c/187e8c14cc405b50c163f989d3d712c3.jpg",
    "https://i.pinimg.com/736x/15/0c/7b/150c7ba79f8b0e4183367647ef068649.jpg",
  ],
  "kids-wear": [
    "https://i.pinimg.com/736x/25/cc/0f/25cc0f3d372f760defe1285ca2854875.jpg",
    "https://i.pinimg.com/736x/ba/6f/28/ba6f28b47488369e8174fa42897bff29.jpg",
    "https://i.pinimg.com/1200x/c5/a1/07/c5a1077e6b8d404b624eb22f35b473e8.jpg",
    "https://i.pinimg.com/736x/ff/e0/e5/ffe0e553983a14d2b8972041d2db6e17.jpg",
  ],
};

type CategoryKey = keyof typeof categoryImages;

type HeroCard = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  price: string;
  description: string;
  features: string[];
  moreImages: string[];
};

const heroCards: HeroCard[] = [
  {
    id: "abaya",
    title: "Abaya Edit",
    subtitle: "Timeless silhouettes from global artisans",
    image:
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
    price: "From $220",
    description: "Lightweight luxurious abayas designed for modern elegance and international appeal.",
    features: [
      "Premium fabric blend",
      "Comfortable unisex tailoring",
      "Limited-run artisan finishes",
    ],
    moreImages: [
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    id: "sneakers",
    title: "Sneaker Culture",
    subtitle: "Street-ready performance for every city.",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    price: "From $140",
    description: "Bold silhouettes built for all-day comfort and runway-worthy style.",
    features: ["Premium cushioning", "Modern materials", "International street style"],
    moreImages: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    id: "jewelry",
    title: "Jewelry Statements",
    subtitle: "Polished accents for any wardrobe.",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
    price: "From $85",
    description: "Refined rings, chains, and earrings designed for luxury daywear.",
    features: ["Fine metalwork", "Minimalist elegance", "High-shine finishes"],
    moreImages: [
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    id: "foreign",
    title: "Global Wear",
    subtitle: "Cultural design translated for modern style.",
    image:
      "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=900&q=80",
    price: "From $180",
    description: "Distinctive looks inspired by craftsmanship from around the world.",
    features: ["Unique textures", "Statement silhouettes", "Season-spanning versatility"],
    moreImages: [
      "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    id: "new",
    title: "New Arrivals",
    subtitle: "Fresh seasonal drops from global designers.",
    image:
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
    price: "From $95",
    description: "Discover the latest premieres in the collection, built around premium materials and modern silhouettes.",
    features: ["Edition-first silhouettes", "Contemporary tailoring", "Polished new-season finishes"],
    moreImages: [
      "https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
    ],
  },
];

const heroFeatures = [
  {
    id: "new",
    title: "Weekly international drops",
    description: "Fresh seasonal finds and capsule releases from our global edit.",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    cardId: "new",
  },
  {
    id: "abaya",
    title: "Crafted for luxe comfort",
    description: "Elegant materials and silhouettes designed for premium everyday wear.",
    image:
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80",
    cardId: "abaya",
  },
  {
    id: "foreign",
    title: "Global inspiration",
    description: "Bold textures and statement finishes inspired by world cultures.",
    image:
      "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=900&q=80",
    cardId: "foreign",
  },
];

export default function Hero() {
  const [selected, setSelected] = useState<HeroCard | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<null | { key: CategoryKey; images: string[]; title: string }>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <section className="relative w-full overflow-hidden bg-(--background)">
      <div className="mx-auto max-w-7xl py-20 px-6">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">
              International craftsmanship
            </p>
            <h1
              className="mt-4 max-w-xl text-5xl font-semibold leading-tight tracking-tight text-(--foreground) sm:text-6xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Modern fashion built for global style and lasting quality.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-zinc-600">
              Discover premium abayas, sneakers, jewelry, and international looks
              that feel polished, wearable, and uniquely yours.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <a
                href="#collections"
                className="inline-flex items-center justify-center rounded-full bg-(--accent) px-6 py-3 text-sm font-medium text-white shadow-sm hover:opacity-95"
              >
                Browse collections
              </a>
              <a
                href="#about"
                className="inline-flex items-center justify-center rounded-full border border-zinc-200 px-6 py-3 text-sm text-zinc-700 hover:bg-zinc-50"
              >
                Learn more
              </a>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {heroFeatures.map((feature) => (
                <button
                  key={feature.id}
                  type="button"
                  onClick={() => {
                    const card = heroCards.find((item) => item.id === feature.cardId);
                    if (card) {
                      setSelected(card);
                    }
                  }}
                  className="group overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative aspect-4/3 overflow-hidden bg-zinc-100">
                    <Image
                      src={feature.image}
                      alt={feature.title}
                      width={600}
                      height={450}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 text-left">
                    <h3 className="text-sm font-semibold text-(--foreground)">
                      {feature.title}
                    </h3>
                    <p className="mt-3 text-sm text-zinc-600">
                      {feature.description}
                    </p>
                    <div className="mt-4 text-sm font-semibold text-(--accent)">
                      More details
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative"
          >
            <div className="aspect-16/10 w-full overflow-hidden rounded-4xl bg-zinc-100 shadow-xl">
              <Image
                src="https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&w=1200&q=80"
                alt="Hero fashion"
                width={1200}
                height={750}
                loading="eager"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-4xl border border-zinc-200 bg-white p-6 shadow-sm">
                <p className="text-sm uppercase tracking-[0.24em] text-zinc-500">
                  Premium finish
                </p>
                <h2 className="mt-3 text-xl font-semibold text-(--foreground)">
                  Refined wardrobe staples
                </h2>
                <p className="mt-2 text-sm text-zinc-600">
                  Hand-selected fabrics and iconic tailoring for elevated everyday
                  dressing.
                </p>
              </div>
              <div className="rounded-4xl border border-zinc-200 bg-white p-6 shadow-sm">
                <p className="text-sm uppercase tracking-[0.24em] text-zinc-500">
                  Worldwide appeal
                </p>
                <h2 className="mt-3 text-xl font-semibold text-(--foreground)">
                  International street ethics
                </h2>
                <p className="mt-2 text-sm text-zinc-600">
                  Tailored designs that feel polished in any major city or market.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <div id="collections" className="mt-16">
          <div className="grid gap-6 lg:grid-cols-3">
            {heroCards.map((card) => (
              <motion.article
                key={card.id}
                whileHover={{ y: -4 }}
                className="group overflow-hidden rounded-4xl border border-zinc-200 bg-white shadow-sm"
              >
                <div className="relative aspect-4/3 overflow-hidden bg-zinc-100">
                  <Image
                    src={card.image}
                    alt={card.title}
                    width={900}
                    height={675}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <span className="text-xs uppercase tracking-[0.3em] text-zinc-500">
                    {card.subtitle}
                  </span>
                  <h3 className="mt-4 text-2xl font-semibold text-(--foreground)">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
                    {card.description}
                  </p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-zinc-500">Starting at</p>
                      <p className="text-lg font-semibold text-(--foreground)">
                        {card.price}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          setSelected(card);
                        }}
                        className="rounded-full bg-(--accent) px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                      >
                        View details
                      </button>
                      <Link
                        href={`/categories/${card.id}`}
                        className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-5 py-2 text-sm font-semibold text-(--foreground) hover:bg-zinc-50"
                      >
                        Shop collection
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        <div id="category-grid" className="mt-16">
          <h2 className="mb-6 text-2xl font-semibold">Collections</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(
              Object.keys(categoryImages) as CategoryKey[]
            ).slice(0, 12).map((key) => {
              const images = categoryImages[key] ?? [];
              const thumb = images[0] ?? "/images/placeholder.svg";
              const title = key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/-/g, " ").replace(/\b\w/g, (s) => s.toUpperCase());

              return (
                <button
                  key={key}
                  onClick={() => setSelectedCategory({ key, images, title })}
                  className="group overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm text-left"
                >
                  <div className="relative aspect-4/3 overflow-hidden bg-zinc-100">
                    <Image src={thumb} alt={title} width={900} height={675} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-(--foreground)">{title}</h3>
                    <p className="mt-2 text-sm text-zinc-500">Explore {title}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="max-w-5xl relative overflow-hidden rounded-4xl bg-white shadow-2xl">
              <button
                aria-label="Close details"
                onClick={() => setSelected(null)}
                className="absolute right-4 top-4 z-50 rounded-full bg-zinc-100 p-2 hover:bg-zinc-200"
              >
                <X className="h-5 w-5 text-zinc-700" />
              </button>
              <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
                <div>
                  <h2 className="text-2xl font-semibold text-(--foreground)">
                    {selected.title}
                  </h2>
                  <p className="text-sm text-zinc-500">{selected.subtitle}</p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-full bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-200"
                >
                  Close
                </button>
              </div>
            <div className="grid gap-6 p-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-4">
                <div className="overflow-hidden rounded-3xl bg-zinc-100">
                  <Image
                    src={selected.moreImages[0]}
                    alt={selected.title}
                    width={1200}
                    height={900}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {selected.moreImages.slice(1).map((src, index) => (
                    <div key={index} className="overflow-hidden rounded-[1.25rem] bg-zinc-100">
                      <Image
                        src={src}
                        alt={`${selected.title} ${index + 1}`}
                        width={600}
                        height={450}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-6 rounded-3xl border border-zinc-200 bg-zinc-50 p-6">
                <div>
                  <p className="text-sm text-zinc-500">Price range</p>
                  <p className="mt-2 text-3xl font-semibold text-(--foreground)">
                    {selected.price}
                  </p>
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">
                    Details
                  </p>
                  <ul className="mt-4 space-y-3 text-sm text-zinc-600">
                    {selected.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <Star className="mt-1 h-4 w-4 text-(--accent)" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-3xl bg-white p-4 shadow-sm">
                  <p className="text-sm font-semibold text-(--foreground)">
                    International standard
                  </p>
                  <p className="mt-2 text-sm text-zinc-600">
                    Crafted with premium materials and designed for global
                    wardrobes.
                  </p>
                </div>
                <Link
                  href={`/categories/${selected.id}`}
                  className="inline-flex w-full items-center justify-center rounded-full bg-(--accent) px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Shop the collection
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {selectedCategory ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="absolute inset-0" onClick={() => setSelectedCategory(null)} />
          <div className="relative z-10 max-w-4xl overflow-hidden rounded-4xl bg-white shadow-2xl">
            <button aria-label="Close gallery" onClick={() => setSelectedCategory(null)} className="absolute right-4 top-4 z-50 rounded-full bg-zinc-100 p-2 hover:bg-zinc-200">Ã—</button>
            <div className="p-6">
              <h2 className="text-2xl font-semibold">{selectedCategory.title}</h2>
              <p className="text-sm text-zinc-500">Gallery</p>
            </div>
            <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
              {selectedCategory.images.length ? (
                selectedCategory.images.map((src, i) => (
                  <a key={i} href={`/categories/${selectedCategory.key}`} className="block overflow-hidden rounded-2xl bg-zinc-100">
                    <Image src={src} alt={`${selectedCategory.title} ${i + 1}`} width={800} height={600} className="h-48 w-full object-cover hover:scale-105 transition-transform" />
                  </a>
                ))
              ) : (
                <div className="p-6 text-zinc-500">No images yet.</div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
