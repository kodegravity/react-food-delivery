import { describe, it, expect } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Routes, Route } from "react-router-dom";
import { renderWithProviders, loginAs } from "./testUtils";
import { CheckoutPage } from "@/pages/customer/CheckoutPage";
import { RestaurantOrdersPage } from "@/pages/restaurant/RestaurantOrdersPage";
import { useCartStore } from "@/store/cartStore";
import { mockDb } from "@/mocks/mockAdapter";

function seedCart() {
  useCartStore.setState({
    restaurantId: "r-1",
    restaurantName: "Bella Trattoria",
    items: [{ menuItemId: "m-1", name: "Margherita", price: 12.5, quantity: 2, imageUrl: "" }],
  });
}

describe("Checkout submission", () => {
  it("validates required fields", async () => {
    loginAs("CUSTOMER");
    seedCart();
    renderWithProviders(
      <Routes>
        <Route path="/customer/checkout" element={<CheckoutPage />} />
        <Route path="/customer/orders/:orderId" element={<div>Tracking Page</div>} />
        <Route path="/customer/cart" element={<div>Cart Page</div>} />
      </Routes>,
      { route: "/customer/checkout" }
    );
    await userEvent.click(screen.getByRole("button", { name: /place order/i }));
    expect(await screen.findByText(/enter a full delivery address/i)).toBeInTheDocument();
    expect(screen.getByText(/enter a valid phone number/i)).toBeInTheDocument();
  });

  it("submits the order, clears the cart and redirects to tracking", async () => {
    loginAs("CUSTOMER");
    seedCart();
    renderWithProviders(
      <Routes>
        <Route path="/customer/checkout" element={<CheckoutPage />} />
        <Route path="/customer/orders/:orderId" element={<div>Tracking Page</div>} />
        <Route path="/customer/cart" element={<div>Cart Page</div>} />
      </Routes>,
      { route: "/customer/checkout" }
    );
    await userEvent.type(screen.getByLabelText(/delivery address/i), "100 Main St, Apt 4B");
    await userEvent.type(screen.getByLabelText(/^phone$/i), "+1 555 0101");
    await userEvent.click(screen.getByRole("button", { name: /place order/i }));
    await waitFor(() => expect(screen.getByText("Tracking Page")).toBeInTheDocument());
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(mockDb.orders[0].deliveryAddress).toBe("100 Main St, Apt 4B");
  });
});

describe("Restaurant order acceptance", () => {
  it("accepts a new order from the orders page", async () => {
    loginAs("RESTAURANT");
    renderWithProviders(<RestaurantOrdersPage />);
    await waitFor(() => expect(screen.getAllByTestId("restaurant-order").length).toBeGreaterThan(0));
    expect(screen.getByText(/🆕 New/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /^accept$/i }));
    await waitFor(() => {
      const order = mockDb.orders.find((o) => o.id === "o-2001");
      expect(order?.status).toBe("RESTAURANT_ACCEPTED");
    });
  });

  it("requires a reason to reject an order", async () => {
    loginAs("RESTAURANT");
    renderWithProviders(<RestaurantOrdersPage />);
    await waitFor(() => screen.getAllByTestId("restaurant-order"));
    await userEvent.click(screen.getByRole("button", { name: /^reject$/i }));
    const submit = await screen.findByRole("button", { name: /reject order/i });
    expect(submit).toBeDisabled();
    await userEvent.type(screen.getByLabelText(/rejection reason/i), "Kitchen closed early");
    expect(submit).toBeEnabled();
    await userEvent.click(submit);
    await waitFor(() => {
      const order = mockDb.orders.find((o) => o.id === "o-2001");
      expect(order?.status).toBe("CANCELLED");
      expect(order?.rejectionReason).toBe("Kitchen closed early");
    });
  });
});

