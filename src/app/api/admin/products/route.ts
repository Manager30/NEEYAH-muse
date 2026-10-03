import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { ObjectId } from "mongodb";
import { authOptions } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { rejectCrossOriginMutation } from "@/lib/request-security";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return (session?.user as { role?: string } | undefined)?.role === "admin";
}

function idFilter(id: string) {
  return ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: new ObjectId() };
}

function validImages(images: unknown): images is string[] {
  return Array.isArray(images) && images.length <= 12 && images.every((image) => {
    if (typeof image !== "string") return false;
    try {
      const url = new URL(image);
      return url.protocol === "https:" && url.hostname === "i.pinimg.com";
    } catch {
      return false;
    }
  });
}

type ProductVariant = { id: string; size?: string; color?: string; stock: number; sku?: string };

function validVariants(variants: unknown): variants is ProductVariant[] {
  return Array.isArray(variants) && variants.length <= 100 && variants.every((variant) => {
    if (!variant || typeof variant !== "object") return false;
    const option = variant as Record<string, unknown>;
    return typeof option.id === "string" && option.id.length > 0 && option.id.length <= 120 &&
      (option.size === undefined || (typeof option.size === "string" && option.size.length <= 80)) &&
      (option.color === undefined || (typeof option.color === "string" && option.color.length <= 80)) &&
      Boolean(option.size || option.color) &&
      Number.isSafeInteger(option.stock) && Number(option.stock) >= 0 &&
      (option.sku === undefined || (typeof option.sku === "string" && option.sku.length <= 120));
  }) && new Set(variants.map((variant) => (variant as ProductVariant).id)).size === variants.length;
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";
}

export async function GET(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const url = new URL(request.url);
    const categorySlug = url.searchParams.get("category");
    const db = await getDB();
    const query: Record<string, unknown> = { deleted: { $ne: true } };
    if (categorySlug) query.categorySlug = categorySlug;
    const products = await db.collection("products").find(query).sort({ createdAt: -1 }).toArray();
    return NextResponse.json(products);
  } catch (error) {
    console.error("Admin products read failed:", error);
    return NextResponse.json({ error: "Could not load products." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const { name, price, description, stock, images, categorySlug, featured, newArrival, brand } = body;
    const variants = body.variants === undefined ? [] : body.variants;
    if (
      typeof name !== "string" || !name.trim() || name.length > 160 ||
      !Number.isSafeInteger(price) || price <= 0 ||
      !Number.isSafeInteger(stock) || stock < 0 ||
      typeof categorySlug !== "string" || !categorySlug.trim() ||
      !validImages(images) || images.length === 0 ||
      !validVariants(variants)
    ) {
      return NextResponse.json({ error: "Enter a name, positive NGN price, stock, category and at least one direct Pinterest image URL (https://i.pinimg.com/...)." }, { status: 400 });
    }
    const db = await getDB();
    const categories = db.collection("categories");
    if (!(await categories.findOne({ slug: categorySlug }))) {
      return NextResponse.json({ error: "Select an existing category." }, { status: 400 });
    }
    const products = db.collection("products");
    const base = slugify(name);
    let slug = base;
    let index = 2;
    while (await products.findOne({ slug })) slug = `${base}-${index++}`;
    const now = new Date();
    const result = await products.insertOne({
      name: name.trim(),
      slug,
      price,
      currency: "NGN",
      description: typeof description === "string" ? description.trim().slice(0, 5000) : "",
      brand: typeof brand === "string" ? brand.trim().slice(0, 120) : "",
      stock,
      variants,
      images,
      categorySlug,
      featured: Boolean(featured),
      newArrival: Boolean(newArrival),
      deleted: false,
      createdAt: now,
      updatedAt: now,
    });
    return NextResponse.json({ ok: true, id: result.insertedId.toString(), slug }, { status: 201 });
  } catch (error) {
    console.error("Admin product creation failed:", error);
    return NextResponse.json({ error: "Could not save the product." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const { id, name, price, description, stock, images, categorySlug, featured, newArrival, brand, variants } = body;
    if (typeof id !== "string" || !id) return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    const update: Record<string, unknown> = { updatedAt: new Date() };
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim() || name.length > 160) return NextResponse.json({ error: "Product name is invalid." }, { status: 400 });
      update.name = name.trim();
    }
    if (price !== undefined) {
      if (!Number.isSafeInteger(price) || price <= 0) return NextResponse.json({ error: "Price must be a positive whole number in NGN." }, { status: 400 });
      update.price = price;
    }
    if (stock !== undefined) {
      if (!Number.isSafeInteger(stock) || stock < 0) return NextResponse.json({ error: "Stock must be zero or a positive whole number." }, { status: 400 });
      update.stock = stock;
    }
    if (variants !== undefined) {
      if (!validVariants(variants)) return NextResponse.json({ error: "Variants must include a size or color and a valid non-negative stock quantity." }, { status: 400 });
      update.variants = variants;
    }
    if (images !== undefined) {
      if (!validImages(images) || images.length === 0) return NextResponse.json({ error: "Use direct Pinterest image URLs (https://i.pinimg.com/...)." }, { status: 400 });
      update.images = images;
    }
    if (categorySlug !== undefined) {
      if (typeof categorySlug !== "string" || !(await (await getDB()).collection("categories").findOne({ slug: categorySlug }))) return NextResponse.json({ error: "Select an existing category." }, { status: 400 });
      update.categorySlug = categorySlug;
    }
    if (description !== undefined) update.description = typeof description === "string" ? description.trim().slice(0, 5000) : "";
    if (brand !== undefined) update.brand = typeof brand === "string" ? brand.trim().slice(0, 120) : "";
    if (featured !== undefined) update.featured = Boolean(featured);
    if (newArrival !== undefined) update.newArrival = Boolean(newArrival);
    const result = await (await getDB()).collection("products").updateOne({ ...idFilter(id), deleted: { $ne: true } }, { $set: update });
    if (!result.matchedCount) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin product update failed:", error);
    return NextResponse.json({ error: "Could not update the product." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    const result = await (await getDB()).collection("products").updateOne({ ...idFilter(id), deleted: { $ne: true } }, { $set: { deleted: true, deletedAt: new Date(), updatedAt: new Date() } });
    if (!result.matchedCount) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin product deletion failed:", error);
    return NextResponse.json({ error: "Could not delete the product." }, { status: 503 });
  }
}