import type { Metadata } from "next";
import { getProductBySlug, getCategoryBySlug, getProductsByCategory } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeImage from "@/components/SafeImage";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import ProductPurchaseActions from "@/components/ProductPurchaseActions";
import WishlistButton from "@/components/WishlistButton";
import BackNavigation from "@/components/BackNavigation";

export const dynamicParams = true;

function formatNaira(price: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(price);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Product not found", robots: { index: false, follow: false } };
  }
  const description = (
    product.description?.trim() ||
    `Buy ${product.name} at NEEYAH Muse. Secure checkout in NGN.`
  ).slice(0, 155);

  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title: product.name,
      description,
      url: `/products/${product.slug}`,
      images: product.images?.[0] ? [{ url: product.images[0] }] : undefined,
    },
  };
}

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

  const stockLevel = product.variants?.length
    ? product.variants.reduce((sum, variant) => sum + variant.stock, 0)
    : product.stock ?? 0;
  const availableSizes = [...new Set(product.variants?.map((variant) => variant.size).filter((size): size is string => Boolean(size)) ?? [])];
  const productDetails = [
    { label: "Brand", value: product.brand?.trim() || "NEEYAH Muse" },
    { label: "Category", value: category?.name || product.category.replaceAll("-", " ") || "Fashion" },
    { label: "SKU", value: product.variants?.find((variant) => variant.sku)?.sku || "—" },
    { label: "Available Sizes", value: availableSizes.length ? availableSizes.join(" / ") : "One Size" },
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description || product.name,
    sku: product.variants?.find((variant) => variant.sku)?.sku || product.slug,
    brand: { "@type": "Brand", name: product.brand?.trim() || "NEEYAH Muse" },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/products/${product.slug}`,
      priceCurrency: "NGN",
      price: product.price,
      availability: stockLevel > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <Header />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <BackNavigation fallback={`/categories/${product.category}`} label={`Back to ${category?.name || "collection"}`} />

          <div className="grid gap-8 lg:grid-cols-2 mt-8">
            <div className="aspect-4/5 bg-zinc-100 overflow-hidden rounded-lg">
              <SafeImage
                src={product.images?.[0]}
                alt={product.name}
                width={800}
                height={1000}
                priority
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
                  <div className="text-2xl font-semibold">{formatNaira(product.price)}</div>
                  {product.compareAtPrice && (
                    <div className="text-sm text-zinc-500 line-through">
                      {formatNaira(product.compareAtPrice)}
                    </div>
                  )}
                </div>
                <div className="rounded-full bg-zinc-100 px-4 py-2 text-sm text-zinc-700">
                  {stockLevel} items left
                </div>
              </div>

              {product.description ? <p className="mb-6 text-base leading-7 text-[#34443b]">{product.description}</p> : null}

              <div className="mb-6 rounded-3xl border border-[#17251e]/15 bg-[#fffdf8] p-5 shadow-[0_12px_32px_-24px_rgba(23,37,30,0.4)] sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#17251e]/10 pb-3">
                  <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#173a2a]">Product details</h2>
                  <span className="rounded-full bg-[#edf1eb] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#173a2a]">Details</span>
                </div>
                <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                  {productDetails.map(({ label, value }) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#58655d]">{label}</dt>
                      <dd className="mt-1.5 wrap-break-word text-sm font-semibold leading-6 text-[#17251e]">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <ProductPurchaseActions product={product} />
              <div className="mt-3"><WishlistButton product={product} /></div>

              <div className="mt-8 flex flex-wrap gap-3 text-xs font-medium text-[#34443b]">
                <div className="rounded-full border border-[#17251e]/10 bg-[#f2f4f0] px-3 py-2">
                  Delivery options shown at checkout
                </div>
                <div className="rounded-full border border-[#17251e]/10 bg-[#f2f4f0] px-3 py-2">Secure checkout</div>
                <div className="rounded-full border border-[#17251e]/10 bg-[#f2f4f0] px-3 py-2">Worldwide shipping</div>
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