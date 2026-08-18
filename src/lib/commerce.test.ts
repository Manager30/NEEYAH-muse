import { describe, expect, it } from "vitest";
import {
  getCategoryBySlug,
  getProductBySlug,
  getProductsByCategory,
} from "./data";

describe("fashion commerce data", () => {
  it("returns the matching category by slug", () => {
    const category = getCategoryBySlug("abaya");

    expect(category?.name).toBe("Abaya Edit");
    expect(category?.accent).toBe("emerald");
  });

  it("returns featured products for a category", () => {
    const products = getProductsByCategory("sneakers");

    expect(products.length).toBeGreaterThan(0);
    expect(products[0]?.category).toBe("sneakers");
  });

  it("returns a product by slug", () => {
    const product = getProductBySlug("aurora-atelier-abaya");

    expect(product?.name).toBe("Aurora Atelier Abaya");
    expect(product?.price).toBe(220);
  });
});
