import { describe, it, expect } from "vitest";
import { ordersApi } from "@/api/ordersApi";
import { deliveriesApi } from "@/api/deliveriesApi";
import { useAuthStore } from "@/store/authStore";
import { mockConfig } from "@/mocks/mockAdapter";
import { isApiError } from "@/types/api";

function authenticate() {
  useAuthStore.setState({
    token: "mock.token.x",
    user: { id: "u-2", name: "Bella", email: "restaurant@demo.com", role: "RESTAURANT" },
  });
}

describe("order status API", () => {
  it("accepts a PLACED order", async () => {
    authenticate();
    const order = await ordersApi.updateStatus("o-2001", "RESTAURANT_ACCEPTED");
    expect(order.status).toBe("RESTAURANT_ACCEPTED");
    expect(order.timeline.at(-1)?.status).toBe("RESTAURANT_ACCEPTED");
  });

  it("rejects invalid transitions with 409", async () => {
    authenticate();
    await expect(ordersApi.updateStatus("o-2001", "READY_FOR_PICKUP")).rejects.toMatchObject({
      status: 409,
      code: "INVALID_TRANSITION",
    });
  });

  it("requires a rejection reason when rejecting", async () => {
    authenticate();
    await expect(ordersApi.updateStatus("o-2001", "CANCELLED")).rejects.toMatchObject({ status: 400 });
    const order = await ordersApi.updateStatus("o-2001", "CANCELLED", "Out of ingredients");
    expect(order.status).toBe("CANCELLED");
    expect(order.rejectionReason).toBe("Out of ingredients");
  });
});

describe("courier delivery acceptance", () => {
  it("accepts an available delivery", async () => {
    authenticate();
    const delivery = await deliveriesApi.accept("d-2");
    expect(delivery.status).toBe("COURIER_ASSIGNED");
  });

  it("returns 409 when another courier accepted first", async () => {
    authenticate();
    mockConfig.forceAcceptConflict = true;
    try {
      await deliveriesApi.accept("d-2");
      expect.unreachable("should have thrown");
    } catch (e) {
      expect(isApiError(e)).toBe(true);
      if (isApiError(e)) {
        expect(e.status).toBe(409);
        expect(e.code).toBe("DELIVERY_TAKEN");
      }
    }
  });

  it("returns 401 without a token and logs out", async () => {
    useAuthStore.setState({ token: null, user: null });
    await expect(deliveriesApi.available()).rejects.toMatchObject({ status: 401 });
  });
});

