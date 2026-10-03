import { describe, expect, it, vi } from "vitest";

vi.mock("./db", () => {
  const categories: Array<Record<string, unknown>> = [
    { _id: "category-1", name: "Abaya Edit", slug: "abaya", accent: "emerald" },
  ];
  const products: Array<Record<string, unknown>> = [
    {
      _id: "product-1",
      name: "Aurora Atelier Abaya",
      slug: "aurora-atelier-abaya",
      categorySlug: "abaya",
      price: 220000,
      stock: 12,
      images: ["https://i.pinimg.com/1200x/8e/10/53/8e1053f27554f87ff93ac85fad4c4ee7.jpg"],
    },
    { _id: "product-2", name: "Runner", slug: "runner", categorySlug: "sneakers", price: 140000, stock: 3 },
    { _id: "product-3", name: "Deleted", slug: "deleted", categorySlug: "abaya", price: 1, deleted: true },
  ];

  return {
    getDB: vi.fn(async () => ({
      collection(name: string) {
        const records = name === "categories" ? categories : products;
        return {
          findOne: async (filter: Record<string, unknown>) => records.find((record) =>
            Object.entries(filter).every(([key, value]) =>
              key === "deleted" && typeof value === "object" && value !== null
                ? record.deleted !== (value as { $ne?: unknown }).$ne
                : record[key as keyof typeof record] === value,
            ),
          ) ?? null,
          find: (filter: Record<string, unknown> = {}) => ({
            toArray: async () => records.filter((record) => Object.entries(filter).every(([key, value]) =>
              key === "deleted" && typeof value === "object" && value !== null
                ? record.deleted !== (value as { $ne?: unknown }).$ne
                : record[key as keyof typeof record] === value,
            )),
          }),
        };
      },
    })),
  };
});

import { getCategoryBySlug, getProductBySlug, getProductsByCategory } from "./data";

describe("fashion commerce data", () => {
  it("returns the matching category by slug", async () => {
    const category = await getCategoryBySlug("abaya");
    expect(category?.name).toBe("Abaya Edit");
    expect(category?.accent).toBe("emerald");
  });

  it("returns products for a category and excludes deleted records", async () => {
    const products = await getProductsByCategory("abaya");
    expect(products).toHaveLength(1);
    expect(products[0]?.category).toBe("abaya");
  });

  it("returns a product by slug with its NGN price and real image", async () => {
    const product = await getProductBySlug("aurora-atelier-abaya");
    expect(product?.name).toBe("Aurora Atelier Abaya");
    expect(product?.price).toBe(220000);
    expect(product?.images?.[0]).toContain("i.pinimg.com");
  });
});