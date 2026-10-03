import { getDB } from "./db";
import type { Document } from "mongodb";

export type Category = {
  id: string;
  name: string;
  slug: string;
  accent?: string;
  bannerImage?: string;
  description?: string;
};

export type Variant = {
  id: string;
  size?: string;
  color?: string;
  sku?: string;
  stock: number;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  stock?: number;
  images?: string[];
  variants?: Variant[];
  gender?: string;
  brand?: string;
  tags?: string[];
  featured?: boolean;
  newArrival?: boolean;
  createdAt?: string;
};

function normalizeCategory(doc: Document): Category {
  return {
    id: doc._id ? String(doc._id) : String(doc.slug ?? ""),
    name: String(doc.name ?? ""),
    slug: String(doc.slug ?? ""),
    accent: typeof doc.accent === "string" ? doc.accent : undefined,
    bannerImage: typeof doc.bannerImage === "string" ? doc.bannerImage : undefined,
    description: typeof doc.description === "string" ? doc.description : undefined,
  };
}

function normalizeProduct(doc: Document): Product {
  const createdAt = doc.createdAt instanceof Date
    ? doc.createdAt.toISOString()
    : typeof doc.createdAt === "string" ? doc.createdAt : undefined;
  return {
    id: doc._id ? String(doc._id) : String(doc.slug ?? ""),
    name: String(doc.name ?? ""),
    slug: typeof doc.slug === "string" ? doc.slug : String(doc._id ?? ""),
    description: typeof doc.description === "string" ? doc.description : undefined,
    category: typeof doc.categorySlug === "string" ? doc.categorySlug : String(doc.category ?? ""),
    price: Number(doc.price ?? 0),
    compareAtPrice: typeof doc.compareAtPrice === "number" ? doc.compareAtPrice : undefined,
    stock: typeof doc.stock === "number" ? doc.stock : undefined,
    images: Array.isArray(doc.images) ? doc.images.filter((image): image is string => typeof image === "string") : undefined,
    variants: Array.isArray(doc.variants) ? doc.variants as Variant[] : undefined,
    gender: typeof doc.gender === "string" ? doc.gender : undefined,
    brand: typeof doc.brand === "string" ? doc.brand : undefined,
    tags: Array.isArray(doc.tags) ? doc.tags.filter((tag): tag is string => typeof tag === "string") : undefined,
    featured: typeof doc.featured === "boolean" ? doc.featured : undefined,
    newArrival: typeof doc.newArrival === "boolean" ? doc.newArrival : undefined,
    createdAt,
  };
}

export async function getCategories(): Promise<Category[]> {
  const db = await getDB();
  const coll = db.collection("categories");
  const docs = await coll.find({}).toArray();
  return docs.map(normalizeCategory);
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  const db = await getDB();
  const coll = db.collection("categories");
  const doc = await coll.findOne({ slug });
  return doc ? normalizeCategory(doc) : undefined;
}

export async function getProductsByCategory(slug: string): Promise<Product[]> {
  const db = await getDB();
  const coll = db.collection("products");
  const docs = await coll.find({ categorySlug: slug, deleted: { $ne: true } }).toArray();
  return docs.map(normalizeProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const db = await getDB();
  const coll = db.collection("products");
  const doc = await coll.findOne({ slug, deleted: { $ne: true } });
  return doc ? normalizeProduct(doc) : undefined;
}

export async function getAllProducts(): Promise<Product[]> {
  const db = await getDB();
  const coll = db.collection("products");
  const docs = await coll.find({ deleted: { $ne: true } }).toArray();
  return docs.map(normalizeProduct);
}
