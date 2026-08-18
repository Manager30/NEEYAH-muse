import Hero from "../components/Hero";
import Header from "../components/Header";
import Footer from "../components/Footer";
import CategoryCard from "../components/CategoryCard";
import { getCategories, getProductsByCategory } from "../lib/data";
import AddToCartButton from "../components/AddToCartButton";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function Home() {
  const categories = await getCategories();
  const sneakers = await getProductsByCategory("sneakers");

  const categoriesWithCounts = await Promise.all(
    categories.map(async (category) => ({
      category,
      count: (await getProductsByCategory(category.slug)).length,
    })),
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <Hero />

        <section id="categories" className="mx-auto max-w-6xl px-6 py-16">
          <h2
            className="mb-6 text-2xl font-semibold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Featured Categories
          </h2>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {categoriesWithCounts.map(({ category, count }) => (
              <CategoryCard
                key={category.id}
                title={category.name}
                href={`/categories/${category.slug}`}
                image={category.bannerImage}
                subtitle={category.description}
                count={count}
              />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20">
          <h3
            className="mb-6 text-xl font-semibold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Trending Sneakers
          </h3>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
            {sneakers.map((p) => (
              <div
                key={p.id}
                className="group overflow-hidden rounded-3xl border border-zinc-200 bg-white p-3 shadow-sm transition hover:shadow-lg"
              >
                <div className="relative overflow-hidden rounded-2xl">
                  <div className="absolute left-3 top-3 z-10 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold">
                    Trending
                  </div>
                  <div className="aspect-4/3 w-full overflow-hidden rounded-lg bg-zinc-100">
                    <Image
                      src={p.images?.[0] ?? "/images/placeholder.svg"}
                      alt={p.name}
                      width={400}
                      height={300}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">{p.name}</div>
                    <div className="text-xs text-zinc-500">{p.brand}</div>
                  </div>
                  <div className="ml-3">
                    <AddToCartButton product={p} variant="pill" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
