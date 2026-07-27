import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MenuItem } from "@/types/restaurant";

export interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

interface CartState {
  restaurantId: string | null;
  restaurantName: string | null;
  items: CartItem[];
  /** Returns false when item belongs to a different restaurant than the current cart. */
  addItem: (item: MenuItem, restaurantName: string, quantity?: number) => boolean;
  increase: (menuItemId: string) => void;
  decrease: (menuItemId: string) => void;
  removeItem: (menuItemId: string) => void;
  clear: () => void;
  /** Replace the cart with a new restaurant's item (used after user confirms). */
  replaceWith: (item: MenuItem, restaurantName: string, quantity?: number) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      restaurantId: null,
      restaurantName: null,
      items: [],
      addItem: (item, restaurantName, quantity = 1) => {
        const { restaurantId, items } = get();
        if (restaurantId && restaurantId !== item.restaurantId) return false;
        const existing = items.find((i) => i.menuItemId === item.id);
        set({
          restaurantId: item.restaurantId,
          restaurantName,
          items: existing
            ? items.map((i) =>
                i.menuItemId === item.id ? { ...i, quantity: i.quantity + quantity } : i
              )
            : [
                ...items,
                {
                  menuItemId: item.id,
                  name: item.name,
                  price: item.price,
                  quantity,
                  imageUrl: item.imageUrl,
                },
              ],
        });
        return true;
      },
      replaceWith: (item, restaurantName, quantity = 1) => {
        set({
          restaurantId: item.restaurantId,
          restaurantName,
          items: [
            {
              menuItemId: item.id,
              name: item.name,
              price: item.price,
              quantity,
              imageUrl: item.imageUrl,
            },
          ],
        });
      },
      increase: (id) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.menuItemId === id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        })),
      decrease: (id) =>
        set((s) => ({
          items: s.items
            .map((i) => (i.menuItemId === id ? { ...i, quantity: i.quantity - 1 } : i))
            .filter((i) => i.quantity > 0),
        })),
      removeItem: (id) =>
        set((s) => {
          const items = s.items.filter((i) => i.menuItemId !== id);
          return items.length === 0
            ? { items, restaurantId: null, restaurantName: null }
            : { items };
        }),
      clear: () => set({ items: [], restaurantId: null, restaurantName: null }),
    }),
    { name: "fd-cart" }
  )
);

export function selectCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.price * i.quantity, 0);
}

export function selectCartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}

