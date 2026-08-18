"use client";

import React, { useEffect, useState } from "react";

type Category = { name: string; slug: string };
type Product = {
  _id: string;
  name: string;
  price: number;
  description?: string;
  stock?: number;
  images?: string[];
  categorySlug?: string;
  featured?: boolean;
  newArrival?: boolean;
};

const emptyForm = {
  name: "",
  price: "",
  description: "",
  stock: "",
  categorySlug: "",
  images: "",
  featured: false,
  newArrival: false,
};

export default function AdminProductsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadProducts() {
    const res = await fetch("/api/admin/products");
    const data = await res.json();
    setProducts(data);
  }

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then(setCategories);
    loadProducts();
  }, []);

  function startEdit(p: Product) {
    setEditingId(p._id);
    setForm({
      name: p.name || "",
      price: String(p.price ?? ""),
      description: p.description || "",
      stock: String(p.stock ?? ""),
      categorySlug: p.categorySlug || "",
      images: (p.images || []).join("\n"),
      featured: !!p.featured,
      newArrival: !!p.newArrival,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.price || !form.categorySlug) {
      setMessage("Name, price, and category are required.");
      return;
    }

    setLoading(true);
    setMessage(null);

    const payload = {
      name: form.name,
      price: Number(form.price),
      description: form.description,
      stock: Number(form.stock) || 0,
      categorySlug: form.categorySlug,
      images: form.images.split("\n").map((s) => s.trim()).filter(Boolean),
      featured: form.featured,
      newArrival: form.newArrival,
    };

    const res = editingId
      ? await fetch("/api/admin/products", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingId, ...payload }),
        })
      : await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setMessage(data.error || "Something went wrong.");
      return;
    }

    setMessage(editingId ? "Product updated." : "Product added.");
    cancelEdit();
    loadProducts();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      loadProducts();
    } else {
      const data = await res.json();
      setMessage(data.error || "Could not delete product.");
    }
  }

  return (
    <div>
      <div className="mb-10 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-emerald-600">Inventory</p>
          <h1 className="mt-2 text-4xl font-semibold text-zinc-950">Products</h1>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm h-fit">
          <h2 className="text-lg font-semibold text-zinc-950">
            {editingId ? "Edit product" : "Add a product"}
          </h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Product name"
              className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="Price"
                type="number"
                className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500"
              />
              <input
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="Stock"
                type="number"
                className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500"
              />
            </div>
            <select
              value={form.categorySlug}
              onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
              className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Description"
              rows={3}
              className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500"
            />
            <textarea
              value={form.images}
              onChange={(e) => setForm({ ...form, images: e.target.value })}
              placeholder="Image URLs, one per line"
              rows={3}
              className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500"
            />
            <div className="flex gap-4 text-sm text-zinc-700">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Featured
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.newArrival}
                  onChange={(e) => setForm({ ...form, newArrival: e.target.checked })}
                />
                New arrival
              </label>
            </div>

            {message ? <p className="text-sm text-zinc-600">{message}</p> : null}

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-[1.25rem] bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-70"
              >
                {loading ? "Saving..." : editingId ? "Save changes" : "Add product"}
              </button>
              {editingId ? (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="rounded-[1.25rem] border border-zinc-200 px-4 py-3 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </div>

        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-zinc-950">All products ({products.length})</h2>
          <div className="space-y-3">
            {products.map((p) => (
              <div
                key={p._id}
                className="flex items-center justify-between rounded-[1.25rem] border border-zinc-100 px-4 py-3"
              >
                <div>
                  <div className="text-sm font-semibold text-zinc-900">{p.name}</div>
                  <div className="text-xs text-zinc-500">
                    ${p.price} - {p.stock ?? 0} in stock - {p.categorySlug || "uncategorized"}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(p)}
                    className="rounded-full border border-zinc-200 px-4 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(p._id)}
                    className="rounded-full border border-rose-200 px-4 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {products.length === 0 ? (
              <p className="text-sm text-zinc-500">No products yet. Add your first one.</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
