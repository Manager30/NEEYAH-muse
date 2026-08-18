"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "./data";

export type CartItem = {
  id: string;
  product: Product;
  quantity: number;
  variant?: { size?: string; color?: string };
};

type CartStore = {
  items: CartItem[];
  addItem: (
    product: Product,
    quantity: number,
    variant?: CartItem["variant"],
  ) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  total: () => number;
};

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, quantity, variant) =>
        set((state) => {
          const existingItem = state.items.find(
            (i) => i.product.id === product.id,
          );
          if (existingItem) {
            return {
              items: state.items.map((i) =>
                i.product.id === product.id
                  ? { ...i, quantity: i.quantity + quantity }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                id: `${product.id}-${Math.random()}`,
                product,
                quantity,
                variant,
              },
            ],
          };
        }),
      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
        })),
      clearCart: () => set({ items: [] }),
      total: () =>
        get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
    }),
    {
      name: "neeyah-cart",
    },
  ),
);
