import Hero from "../components/Hero";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { getAllProducts, getCategories } from "../lib/data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getAllProducts(),
  ]);
  const products = allProducts
    .filter((product) => product.images?.length && (product.variants?.length ? product.variants.reduce((sum, variant) => sum + variant.stock, 0) : product.stock ?? 0) > 0)
    .sort((left, right) => Number(right.featured) - Number(left.featured) || Number(right.newArrival) - Number(left.newArrival))
    .slice(0, 36);
  const categoryCounts = Object.fromEntries(
    categories.map((category) => [category.slug.toLowerCase(), allProducts.filter((product) => product.category.toLowerCase() === category.slug.toLowerCase()).length]),
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <Hero products={products} categories={categories} categoryCounts={categoryCounts} />
      </main>

      <Footer />
    </div>
  );
}
