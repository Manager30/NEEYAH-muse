import type { Metadata } from "next";
import { getCategoryBySlug, getProductsByCategory } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Image from "next/image";
import Link from "next/link";
import CategoryProductsGrid from "@/components/CategoryProductsGrid";
import BackNavigation from "@/components/BackNavigation";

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
    "unisex-clothing",
    "shoes",
    "slides",
    "jalab",
    "designers",
    "lace",
  ].map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return { title: "Category not found", robots: { index: false, follow: false } };
  }
  const description = (
    category.description?.trim() ||
    `Shop ${category.name} at NEEYAH Muse. Premium modest fashion with secure checkout in Nigeria.`
  ).slice(0, 155);

  return {
    title: `${category.name} in Nigeria`,
    description,
    alternates: { canonical: `/categories/${category.slug}` },
    openGraph: {
      title: category.name,
      description,
      url: `/categories/${category.slug}`,
      images: category.bannerImage ? [{ url: category.bannerImage }] : undefined,
    },
  };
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
        <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8">
          <BackNavigation fallback="/" label="Back to the edit" />
        </div>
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
            <CategoryProductsGrid products={categoryProducts} />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}