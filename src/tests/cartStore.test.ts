import { describe, it, expect } from "vitest";
import { useCartStore, selectCartSubtotal } from "@/store/cartStore";
import { mockMenuItems } from "@/mocks/data";

const margherita = mockMenuItems.find((i) => i.id === "m-1")!;
const tiramisu = mockMenuItems.find((i) => i.id === "m-5")!;
const otherRestaurantItem = mockMenuItems.find((i) => i.restaurantId === "r-2")!;

describe("cartStore", () => {
  it("adds items and accumulates quantity", () => {
    const store = useCartStore.getState();
    expect(store.addItem(margherita, "Bella Trattoria")).toBe(true);
    expect(useCartStore.getState().addItem(margherita, "Bella Trattoria", 2)).toBe(true);
    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(3);
  });

  it("prevents items from multiple restaurants", () => {
    useCartStore.getState().addItem(margherita, "Bella Trattoria");
    const ok = useCartStore.getState().addItem(otherRestaurantItem, "Sakura Sushi");
    expect(ok).toBe(false);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().restaurantId).toBe("r-1");
  });

  it("replaceWith clears the cart and starts a new one", () => {
    useCartStore.getState().addItem(margherita, "Bella Trattoria");
    useCartStore.getState().replaceWith(otherRestaurantItem, "Sakura Sushi", 2);
    const state = useCartStore.getState();
    expect(state.restaurantId).toBe("r-2");
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(2);
  });

  it("computes subtotal, decreases and removes items", () => {
    useCartStore.getState().addItem(margherita, "Bella Trattoria", 2);
    useCartStore.getState().addItem(tiramisu, "Bella Trattoria");
    expect(selectCartSubtotal(useCartStore.getState().items)).toBeCloseTo(12.5 * 2 + 6.5);
    useCartStore.getState().decrease(margherita.id);
    useCartStore.getState().decrease(margherita.id); // quantity hits 0 → removed
    expect(useCartStore.getState().items).toHaveLength(1);
    useCartStore.getState().removeItem(tiramisu.id);
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().restaurantId).toBeNull();
  });

  it("persists cart state to localStorage", () => {
    useCartStore.getState().addItem(margherita, "Bella Trattoria");
    const raw = localStorage.getItem("fd-cart");
    expect(raw).toBeTruthy();
    const persisted = JSON.parse(raw!);
    expect(persisted.state.items[0].menuItemId).toBe("m-1");
    expect(persisted.state.restaurantId).toBe("r-1");
  });
});

