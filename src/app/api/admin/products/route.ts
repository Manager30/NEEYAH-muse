import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { ObjectId } from "mongodb";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  return role === "admin";
}

function toIdFilter(id: string) {
  return ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const category = url.searchParams.get("category");
  const db = await getDB();
  const coll = (db as any).collection("products");
  const filter: Record<string, unknown> = { deleted: { $ne: true } };
  if (category) {
    filter.categorySlug = category;
  }
  const docs = await coll.find(filter).toArray();
  return NextResponse.json(docs);
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, price, description, stock, variants, images, categorySlug, featured, newArrival } = body;
  if (!name || !price || !categorySlug) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const db = await getDB();
  const coll = (db as any).collection("products");

  function slugify(input: string) {
    return input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  const baseSlug = slugify(name) || "product";
  let slug = baseSlug;
  let suffix = 2;
  while (await coll.findOne({ slug })) {
    slug = baseSlug + "-" + suffix;
    suffix++;
  }

  const now = new Date().toISOString();
  const product = {
    name,
    slug,
    price: Number(price),
    description: description || "",
    stock: Number(stock) || 0,
    variants: variants || [],
    images: images || [],
    categorySlug,
    featured: !!featured,
    newArrival: !!newArrival,
    deleted: false,
    createdAt: now,
    updatedAt: now,
  };

  const result = await coll.insertOne(product);
  return NextResponse.json({ ok: true, id: result.insertedId });
}

export async function PATCH(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, name, price, description, stock, images, categorySlug, featured, newArrival } = body;
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const update: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  if (name !== undefined) update.name = name;
  if (price !== undefined) update.price = Number(price);
  if (description !== undefined) update.description = description;
  if (stock !== undefined) update.stock = Number(stock);
  if (images !== undefined) update.images = images;
  if (categorySlug !== undefined) update.categorySlug = categorySlug;
  if (featured !== undefined) update.featured = !!featured;
  if (newArrival !== undefined) update.newArrival = !!newArrival;

  const db = await getDB();
  const coll = (db as any).collection("products");
  const result = await coll.updateOne(toIdFilter(id), { $set: update });

  if (!result.matchedCount) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const db = await getDB();
  const coll = (db as any).collection("products");
  const result = await coll.updateOne(toIdFilter(id), {
    $set: { deleted: true, deletedAt: new Date().toISOString() },
  });

  if (!result.matchedCount) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
