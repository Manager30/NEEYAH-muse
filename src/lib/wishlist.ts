"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "./data";

type WishlistStore = {
  products: Product[];
  toggle: (product: Product) => void;
  remove: (productId: string) => void;
  has: (productId: string) => boolean;
};

export const useWishlist = create<WishlistStore>()(persist((set, get) => ({
  products: [],
  toggle: (product) => set((state) => ({
    products: state.products.some((item) => item.id === product.id)
      ? state.products.filter((item) => item.id !== product.id)
      : [...state.products, product],
  })),
  remove: (productId) => set((state) => ({ products: state.products.filter((item) => item.id !== productId) })),
  has: (productId) => get().products.some((item) => item.id === productId),
}), { name: "neeyah-wishlist" }));
