"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "./data";

export type CartItem = {
  id: string;
  product: Product;
  quantity: number;
  variant?: { id?: string; size?: string; color?: string };
};

type CartStore = {
  items: CartItem[];
  addItem: (
    product: Product,
    quantity: number,
    variant?: CartItem["variant"],
  ) => void;
  removeItem: (id: string) => void;
  removeProducts: (productIds: string[]) => void;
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
          const maxStock = variant?.id
            ? product.variants?.find((entry) => entry.id === variant.id)?.stock ?? 0
            : variant?.size
            ? product.variants?.find((entry) => entry.size === variant.size && (!variant.color || entry.color === variant.color))?.stock ?? 0
            : variant?.color
              ? product.variants?.find((entry) => entry.color === variant.color)?.stock ?? 0
            : product.stock ?? product.variants?.reduce((sum, entry) => sum + entry.stock, 0) ?? 0;
          if (!Number.isSafeInteger(quantity) || quantity < 1 || maxStock < 1) return state;
          const existingItem = state.items.find((item) =>
            item.product.id === product.id &&
            item.variant?.id === variant?.id &&
            item.variant?.size === variant?.size &&
            item.variant?.color === variant?.color,
          );
          if (existingItem) {
            const nextQuantity = Math.min(maxStock, existingItem.quantity + quantity);
            return {
              items: state.items.map((i) =>
                i.id === existingItem.id
                  ? { ...i, quantity: nextQuantity }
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
      removeProducts: (productIds) =>
        set((state) => ({
          items: state.items.filter((i) => !productIds.includes(i.product.id)),
        })),
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== id) return item;
            const maxStock = item.variant?.id
              ? item.product.variants?.find((entry) => entry.id === item.variant?.id)?.stock ?? 0
              : item.variant?.size
              ? item.product.variants?.find((entry) => entry.size === item.variant?.size && (!item.variant?.color || entry.color === item.variant.color))?.stock ?? 0
              : item.variant?.color
                ? item.product.variants?.find((entry) => entry.color === item.variant?.color)?.stock ?? 0
              : item.product.stock ?? item.product.variants?.reduce((sum, entry) => sum + entry.stock, 0) ?? 0;
            return { ...item, quantity: Math.max(1, Math.min(maxStock, Math.floor(quantity))) };
          }),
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