import { describe, it, expect } from "vitest";
import { canTransition, canTransitionDelivery, nextDeliveryStatus } from "@/utils/statusTransitions";

describe("restaurant order transitions", () => {
  it("allows valid transitions", () => {
    expect(canTransition("PLACED", "RESTAURANT_ACCEPTED")).toBe(true);
    expect(canTransition("RESTAURANT_ACCEPTED", "PREPARING")).toBe(true);
    expect(canTransition("PREPARING", "READY_FOR_PICKUP")).toBe(true);
    expect(canTransition("PLACED", "CANCELLED")).toBe(true);
  });

  it("rejects invalid transitions", () => {
    expect(canTransition("PLACED", "PREPARING")).toBe(false);
    expect(canTransition("PREPARING", "DELIVERED")).toBe(false);
    expect(canTransition("DELIVERED", "PLACED")).toBe(false);
    expect(canTransition("READY_FOR_PICKUP", "PREPARING")).toBe(false);
  });
});

describe("delivery transitions", () => {
  it("follows the strict delivery flow", () => {
    expect(nextDeliveryStatus("COURIER_ASSIGNED")).toBe("ARRIVED_AT_RESTAURANT");
    expect(canTransitionDelivery("PICKED_UP", "OUT_FOR_DELIVERY")).toBe(true);
    expect(canTransitionDelivery("COURIER_ASSIGNED", "DELIVERED")).toBe(false);
    expect(nextDeliveryStatus("DELIVERED")).toBeNull();
  });
});

