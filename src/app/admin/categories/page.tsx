"use client";

import React, { useEffect, useState } from "react";

type Category = { name: string; slug: string; description?: string; bannerImage?: string };
type Product = { _id?: string; name: string; price: number };

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [bannerImage, setBannerImage] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then(setCategories);
  }, []);

  useEffect(() => {
    if (!selected) return;
    fetch(`/api/admin/products?category=${selected}`)
      .then((r) => r.json())
      .then(setProducts);
  }, [selected]);

  async function createCategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug, description, bannerImage }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Error");
      return;
    }
    setCategories((c) => [...c, { name, slug, description, bannerImage }]);
    setName("");
    setSlug("");
    setDescription("");
    setBannerImage("");
    setMessage("Category created.");
  }

  return (
    <div>
      <div className="mb-10">
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-600">Catalog</p>
        <h1 className="mt-2 text-4xl font-semibold text-zinc-950">Categories</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm h-fit">
          <h3 className="text-lg font-semibold text-zinc-950">Create category</h3>
          <form onSubmit={createCategory} className="mt-4 space-y-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Display name"
              className="w-full rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500"
            />
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="slug (e.g. abaya)"
              className="w-full rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short collection description (optional)"
              rows={2}
              className="w-full rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500"
            />
            <input
              type="url"
              value={bannerImage}
              onChange={(e) => setBannerImage(e.target.value)}
              placeholder="Direct category image URL (optional)"
              className="w-full rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500"
            />
            <div className="flex gap-2">
              <button className="flex-1 rounded-[1.25rem] bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800">
                Create
              </button>
              <button
                type="button"
                onClick={() => {
                  setName("");
                  setSlug("");
                  setDescription("");
                  setBannerImage("");
                }}
                className="rounded-[1.25rem] border border-zinc-200 px-4 py-3 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Reset
              </button>
            </div>
            {message ? <p className="text-sm text-zinc-600">{message}</p> : null}
          </form>
        </div>

        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-zinc-950">All categories</h3>
          <div className="mt-4 grid gap-2">
            {categories.map((c) => (
              <button
                key={c.slug}
                onClick={() => setSelected(c.slug)}
                className={`w-full rounded-2xl px-4 py-3 text-left text-sm transition hover:bg-emerald-50 ${
                  selected === c.slug ? "bg-emerald-50 text-emerald-700" : "text-zinc-700"
                }`}
              >
                {c.name} <span className="text-zinc-400">/{c.slug}</span>
              </button>
            ))}
            {categories.length === 0 ? (
              <p className="text-sm text-zinc-500">No categories yet.</p>
            ) : null}
          </div>

          {selected ? (
            <div className="mt-8 border-t border-zinc-100 pt-6">
              <h4 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                Products in {selected}
              </h4>
              <div className="mt-4 grid gap-3">
                {products.map((p) => (
                  <div
                    key={p._id || p.name}
                    className="flex items-center justify-between rounded-[1.25rem] border border-zinc-100 px-4 py-3"
                  >
                    <div>
                      <div className="font-semibold text-zinc-900">{p.name}</div>
                      <div className="text-sm text-zinc-500">{formatNaira(p.price)}</div>
                    </div>
                  </div>
                ))}
                {products.length === 0 ? (
                  <p className="text-sm text-zinc-500">No products in this category yet.</p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
