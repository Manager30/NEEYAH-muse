import { getDB } from "./db";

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
  createdAt?: string;
};

function normalizeCategory(doc: any): Category {
  return {
    id: doc._id ? String(doc._id) : doc.slug,
    name: doc.name,
    slug: doc.slug,
    accent: doc.accent,
    bannerImage: doc.bannerImage,
    description: doc.description,
  };
}

function normalizeProduct(doc: any): Product {
  return {
    id: doc._id ? String(doc._id) : doc.slug,
    name: doc.name,
    slug: doc.slug || String(doc._id),
    description: doc.description,
    category: doc.categorySlug || doc.category,
    price: doc.price,
    compareAtPrice: doc.compareAtPrice,
    stock: doc.stock,
    images: doc.images,
    variants: doc.variants,
    gender: doc.gender,
    brand: doc.brand,
    tags: doc.tags,
    featured: doc.featured,
    createdAt: doc.createdAt,
  };
}

export async function getCategories(): Promise<Category[]> {
  const db = await getDB();
  const coll = (db as any).collection("categories");
  const docs = await coll.find({}).toArray();
  return docs.map(normalizeCategory);
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  const db = await getDB();
  const coll = (db as any).collection("categories");
  const doc = await coll.findOne({ slug });
  return doc ? normalizeCategory(doc) : undefined;
}

export async function getProductsByCategory(slug: string): Promise<Product[]> {
  const db = await getDB();
  const coll = (db as any).collection("products");
  const docs = await coll.find({ categorySlug: slug, deleted: { $ne: true } }).toArray();
  return docs.map(normalizeProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const db = await getDB();
  const coll = (db as any).collection("products");
  const doc = await coll.findOne({ slug, deleted: { $ne: true } });
  return doc ? normalizeProduct(doc) : undefined;
}

export async function getAllProducts(): Promise<Product[]> {
  const db = await getDB();
  const coll = (db as any).collection("products");
  const docs = await coll.find({ deleted: { $ne: true } }).toArray();
  return docs.map(normalizeProduct);
}
