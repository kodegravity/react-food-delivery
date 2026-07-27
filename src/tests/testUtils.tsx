import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { ToastContainer } from "@/components/ui/Toast";
import type { UserRole } from "@/types/auth";

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
}

export function renderWithProviders(ui: ReactElement, { route = "/" } = {}) {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        {ui}
        <ToastContainer />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

export function loginAs(role: UserRole) {
  useAuthStore.setState({
    token: "mock.token.value",
    user: { id: "test-user", name: "Test User", email: "test@demo.com", role },
  });
}

