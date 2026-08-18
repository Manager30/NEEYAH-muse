import { getProductBySlug, getCategoryBySlug, getProductsByCategory } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import AddToCartButton from "@/components/AddToCartButton";

export const dynamicParams = true;

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  const category = product ? await getCategoryBySlug(product.category) : null;
  const relatedProducts = product
    ? (await getProductsByCategory(product.category))
        .filter((p) => p.id !== product.id)
        .slice(0, 4)
    : [];

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 mx-auto max-w-6xl px-6 py-20">
          <div className="text-center">
            <h1 className="text-3xl font-semibold mb-4">Product not found</h1>
            <Link href="/" className="text-emerald-700 hover:underline">
              Back to home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const stockLevel = product.variants?.[0]?.stock ?? product.stock ?? 0;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <Link
            href={`/categories/${product.category}`}
            className="text-sm text-zinc-600 hover:text-black"
          >
            &larr; {category?.name}
          </Link>

          <div className="grid gap-8 lg:grid-cols-2 mt-8">
            <div className="aspect-4/5 bg-zinc-100 overflow-hidden rounded-lg">
              <Image
                src={product.images?.[0] ?? "/images/placeholder.svg"}
                alt={product.name}
                width={800}
                height={1000}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h1
                className="text-4xl font-semibold mb-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {product.name}
              </h1>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-4">
                <div>
                  <div className="text-2xl font-semibold">${product.price}</div>
                  {product.compareAtPrice && (
                    <div className="text-sm text-zinc-500 line-through">
                      ${product.compareAtPrice}
                    </div>
                  )}
                </div>
                <div className="rounded-full bg-zinc-100 px-4 py-2 text-sm text-zinc-700">
                  {stockLevel} items left
                </div>
              </div>

              <p className="text-zinc-600 mb-6">{product.description}</p>

              <div className="mb-6 rounded-3xl border border-zinc-200 bg-zinc-50 p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-semibold text-zinc-700">Brand</p>
                    <p className="text-sm text-zinc-600">{product.brand}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-700">Category</p>
                    <p className="text-sm text-zinc-600">{category?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-700">SKU</p>
                    <p className="text-sm text-zinc-600">
                      {product.variants?.[0]?.sku ?? "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-700">Available Sizes</p>
                    <p className="text-sm text-zinc-600">
                      {product.variants && product.variants.length > 0
                        ? product.variants.map((v) => v.size).join(" / ")
                        : "One Size"}
                    </p>
                  </div>
                </div>
              </div>

              {product.variants && product.variants.length > 0 ? (
                <div className="mb-6">
                  <div className="text-sm font-semibold mb-2">Size</div>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        className="rounded-full border border-zinc-300 px-4 py-2 text-sm hover:border-black"
                      >
                        {v.size}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <AddToCartButton product={product} />

              <button className="w-full border border-zinc-300 py-3 rounded-md font-medium hover:bg-zinc-50 mt-3">
                Buy Now
              </button>

              <div className="mt-8 flex flex-wrap gap-3 text-xs text-zinc-500">
                <div className="rounded-full bg-zinc-100 px-3 py-2">
                  Free delivery on orders over $150
                </div>
                <div className="rounded-full bg-zinc-100 px-3 py-2">Secure checkout</div>
                <div className="rounded-full bg-zinc-100 px-3 py-2">Worldwide shipping</div>
              </div>
            </div>
          </div>

          {relatedProducts.length > 0 ? (
            <section className="mt-20">
              <h2
                className="text-2xl font-semibold mb-6"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Complete the Look
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} compact />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </main>

      <Footer />
    </div>
  );
}
