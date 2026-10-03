import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { getAllProducts } from "@/lib/data";
import Link from "next/link";
import BackNavigation from "@/components/BackNavigation";

type SearchPageProps = { searchParams: Promise<{ q?: string }> };

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 100);
  const products = query ? await getAllProducts() : [];
  const normalizedQuery = query.toLocaleLowerCase("en-NG");
  const results = products.filter((product) => {
    const availableStock = product.variants?.length
      ? product.variants.reduce((sum, variant) => sum + variant.stock, 0)
      : product.stock ?? 0;
    const searchable = [product.name, product.description, product.category, product.brand, ...(product.tags ?? [])]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("en-NG");
    return availableStock > 0 && Boolean(product.images?.length) && searchable.includes(normalizedQuery);
  }).slice(0, 48);

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f1e9]">
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <BackNavigation fallback="/" label="Back to the edit" />
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8b5a36]">Find your next favorite</p>
        <h1 className="mt-2 font-(family-name:--font-display) text-4xl text-[#17251e] sm:text-5xl">Search the edit</h1>
        <form action="/search" className="mt-7 flex max-w-2xl gap-3">
          <label className="sr-only" htmlFor="catalog-search">Search products and collections</label>
          <input id="catalog-search" name="q" type="search" defaultValue={query} placeholder="Try abaya, scarf, sneakers…" className="min-w-0 flex-1 rounded-full border border-[#34443b]/30 bg-[#fffdf8] px-5 py-3.5 text-sm text-[#17251e] outline-none placeholder:text-[#58655d] focus:border-[#173a2a] focus:ring-4 focus:ring-[#173a2a]/10" />
          <button type="submit" className="rounded-full bg-[#173a2a] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#24543d]">Search</button>
        </form>

        {query ? <p className="mt-8 text-sm font-medium text-[#526057]">{results.length} {results.length === 1 ? "piece" : "pieces"} matching “{query}”</p> : <p className="mt-8 text-sm text-[#526057]">Search product names, descriptions, brands, tags, and collections.</p>}
        {results.length ? (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((product) => <ProductCard key={product.id} product={product} compact />)}
          </div>
        ) : query ? (
          <div className="mt-6 rounded-3xl border border-dashed border-[#17251e]/20 bg-[#fffdf8]/75 p-10 text-center">
            <h2 className="font-semibold text-[#17251e]">No matches just yet.</h2>
            <p className="mt-2 text-sm text-[#58655d]">Try another word or explore a collection.</p>
            <Link href="/#shop-categories" className="mt-5 inline-flex rounded-full bg-[#173a2a] px-5 py-3 text-sm font-semibold text-white">Browse collections</Link>
          </div>
        ) : null}
      </main>
      <Footer />
    </div>
  );
}
