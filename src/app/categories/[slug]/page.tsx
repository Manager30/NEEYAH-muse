import { getCategoryBySlug, getProductsByCategory } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Image from "next/image";
import Link from "next/link";
import CategoryProductsGrid from "@/components/CategoryProductsGrid";

export const dynamicParams = true;

export async function generateStaticParams() {
  return [
    "abaya",
    "sneakers",
    "foreign",
    "jewelry",
    "new",
    "luxury-lace",
    "bags",
    "watches",
    "hijab",
    "jersey-scarf",
    "accessories",
    "kids-wear",
  ].map((slug) => ({ slug }));
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  const categoryProducts = category ? await getProductsByCategory(slug) : [];

  if (!category) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 mx-auto max-w-6xl px-6 py-20">
          <div className="text-center">
            <h1 className="text-3xl font-semibold mb-4">Category not found</h1>
            <Link href="/" className="text-emerald-700 hover:underline">
              Back to home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <div className="aspect-16/6 w-full bg-zinc-100 overflow-hidden">
          <Image
            src={category.bannerImage ?? "/images/placeholder.svg"}
            alt={category.name}
            width={1600}
            height={600}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="mx-auto max-w-6xl px-6 py-10">
          <h1
            className="text-4xl font-semibold mb-2"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {category.name}
          </h1>
          {category.description && (
            <p className="text-zinc-600 mb-6">{category.description}</p>
          )}

          {categoryProducts.length === 0 ? (
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-10 text-center text-zinc-500">
              No products in this category yet. Check back soon.
            </div>
          ) : (
            <div className="grid lg:grid-cols-4 gap-6 mb-10">
              <div className="text-sm">
                <div className="font-semibold mb-3">Filter</div>
                <div className="space-y-2 text-zinc-600">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded" />
                    <span>Size: S</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded" />
                    <span>Size: M</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded" />
                    <span>Size: L</span>
                  </label>
                </div>
              </div>

              <div className="lg:col-span-3">
                <CategoryProductsGrid products={categoryProducts} />
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
