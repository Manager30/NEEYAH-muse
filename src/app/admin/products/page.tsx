"use client";

import React, { useEffect, useState } from "react";

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
}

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
  variants?: Array<{ id: string; size?: string; color?: string; stock: number; sku?: string }>;
};

const emptyForm = {
  name: "",
  price: "",
  description: "",
  stock: "",
  categorySlug: "",
  images: "",
  variants: "",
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
  const [uploading, setUploading] = useState(false);

  async function loadProducts() {
    try {
      const response = await fetch("/api/admin/products");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load products.");
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load products.");
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/admin/categories"), fetch("/api/admin/products")])
      .then(async ([categoryResponse, productResponse]) => {
        const [categoryData, productData] = await Promise.all([categoryResponse.json(), productResponse.json()]);
        if (!categoryResponse.ok || !productResponse.ok) {
          throw new Error(categoryData.error || productData.error || "Could not load inventory.");
        }
        if (!active) return;
        setCategories(Array.isArray(categoryData) ? categoryData : []);
        setProducts(Array.isArray(productData) ? productData : []);
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : "Could not load inventory.");
      });
    return () => { active = false; };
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
      variants: (p.variants || []).map((variant) => [variant.size ?? "", variant.color ?? "", variant.stock, variant.sku ?? ""].join("|" )).join("\n"),
      featured: !!p.featured,
      newArrival: !!p.newArrival,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setMessage(null);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const data = new FormData();
        data.append("file", file);
        data.append("upload_preset", process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET as string);
        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
          { method: "POST", body: data },
        );
        const json = await res.json();
        if (json.secure_url) {
          uploaded.push(json.secure_url);
        } else {
          console.error("Cloudinary upload failed:", json);
        }
      }
      if (uploaded.length) {
        setForm((f) => ({
          ...f,
          images: [f.images, ...uploaded].filter(Boolean).join("\n"),
        }));
        setMessage(
          uploaded.length === files.length
            ? `${uploaded.length} image${uploaded.length > 1 ? "s" : ""} uploaded.`
            : `${uploaded.length} of ${files.length} images uploaded — check console for errors on the rest.`,
        );
      } else {
        setMessage("Upload failed — check your Cloudinary upload preset is set to Unsigned.");
      }
    } catch {
      setMessage("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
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
      variants: form.variants.split("\n").map((line) => line.trim()).filter(Boolean).map((line, index) => {
        const [size, color, stock, sku] = line.split("|").map((part) => part.trim());
        return { id: `${form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${index + 1}`, size: size || undefined, color: color || undefined, stock: Number(stock), sku: sku || undefined };
      }),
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
                placeholder="Price (NGN)"
                type="number"
                min="1"
                step="1"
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
            <label className="block space-y-2 text-xs text-zinc-600">
              <span>Upload from gallery or camera</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                disabled={uploading}
                className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 disabled:opacity-60"
              />
              {uploading ? <span className="text-emerald-600">Uploading...</span> : null}
            </label>
            <textarea
              value={form.images}
              onChange={(e) => setForm({ ...form, images: e.target.value })}
              placeholder="Or paste direct image URLs (any https:// source), one per line"
              rows={3}
              className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500"
            />
            <label className="block space-y-2 text-xs text-zinc-600">
              <span>Optional variants, one per line: Size | Color | Stock | SKU</span>
              <textarea
                value={form.variants}
                onChange={(e) => setForm({ ...form, variants: e.target.value })}
                placeholder={"S | Black | 4 | AB-S-BLK\nM | Black | 6 | AB-M-BLK"}
                rows={3}
                className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400"
              />
            </label>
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
                disabled={loading || uploading}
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
                    {formatNaira(p.price)} - {(p.variants?.length ? p.variants.reduce((sum, variant) => sum + variant.stock, 0) : p.stock ?? 0)} in stock - {p.categorySlug || "uncategorized"}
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