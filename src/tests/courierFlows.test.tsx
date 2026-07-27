import { describe, it, expect } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders, loginAs } from "./testUtils";
import { AvailableDeliveriesPage } from "@/pages/courier/AvailableDeliveriesPage";
import { useCourierStore } from "@/store/courierStore";
import { mockConfig, mockDb } from "@/mocks/mockAdapter";

describe("Courier delivery acceptance UI", () => {
  it("shows offline state when courier is offline", () => {
    loginAs("COURIER");
    renderWithProviders(<AvailableDeliveriesPage />);
    expect(screen.getByText(/you're offline/i)).toBeInTheDocument();
  });

  it("lists available deliveries when online and accepts one", async () => {
    loginAs("COURIER");
    useCourierStore.setState({ online: true });
    renderWithProviders(<AvailableDeliveriesPage />);
    await waitFor(() => expect(screen.getAllByTestId("delivery-card").length).toBeGreaterThan(0));
    await userEvent.click(screen.getAllByRole("button", { name: /accept delivery/i })[0]);
    await waitFor(() => {
      expect(mockDb.deliveries.find((d) => d.id === "d-2")?.status).toBe("COURIER_ASSIGNED");
    });
  });

  it("handles HTTP 409 when another courier accepted first", async () => {
    loginAs("COURIER");
    useCourierStore.setState({ online: true });
    mockConfig.forceAcceptConflict = true;
    renderWithProviders(<AvailableDeliveriesPage />);
    await waitFor(() => screen.getAllByTestId("delivery-card"));
    await userEvent.click(screen.getAllByRole("button", { name: /accept delivery/i })[0]);
    expect(
      await screen.findByText(/another courier accepted this delivery/i)
    ).toBeInTheDocument();
  });
});

