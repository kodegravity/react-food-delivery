import "@testing-library/jest-dom/vitest";
import { beforeEach, afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { apiClient } from "@/api/client";
import { installMockAdapter, resetMockDb, mockConfig } from "@/mocks/mockAdapter";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { useCourierStore } from "@/store/courierStore";

installMockAdapter(apiClient);
mockConfig.delayMs = 0;

beforeEach(() => {
  resetMockDb();
  localStorage.clear();
  useAuthStore.setState({ token: null, user: null });
  useCartStore.setState({ items: [], restaurantId: null, restaurantName: null });
  useCourierStore.setState({ online: false });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

