import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/store/authStore";
import type { ApiError } from "@/types/api";

const USE_MOCK = import.meta.env.VITE_USE_MOCK_API === "true";
const MAX_GET_RETRIES = 2;

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api/v1",
  timeout: 15_000,
});

function generateCorrelationId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  config.headers.set("X-Correlation-Id", generateCorrelationId());
  return config;
});

const STATUS_MESSAGES: Record<number, string> = {
  401: "Your session has expired. Please log in again.",
  403: "You don't have permission to perform this action.",
  404: "The requested resource was not found.",
  409: "This action conflicts with the current state. Please refresh and try again.",
  413: "The upload is too large.",
  429: "Too many requests. Please slow down and try again shortly.",
  500: "Something went wrong on our side. Please try again.",
};

interface RetryableConfig extends AxiosRequestConfig {
  __retryCount?: number;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<Partial<ApiError>>) => {
    const config = (error.config ?? {}) as RetryableConfig;
    const status = error.response?.status ?? 0;

    // Safe retries for idempotent GET requests only (network errors / 5xx / 429).
    const retryable = status === 0 || status >= 500 || status === 429;
    if (config.method?.toLowerCase() === "get" && retryable) {
      config.__retryCount = (config.__retryCount ?? 0) + 1;
      if (config.__retryCount <= MAX_GET_RETRIES) {
        await new Promise((r) => setTimeout(r, 300 * config.__retryCount!));
        return apiClient.request(config);
      }
    }

    // Logout on token expiration.
    if (status === 401 && useAuthStore.getState().token) {
      useAuthStore.getState().logout();
    }

    const data = error.response?.data;
    const apiError: ApiError = {
      status,
      code: data?.code,
      message:
        data?.message ??
        STATUS_MESSAGES[status] ??
        (status === 0 ? "Network error. Check your connection." : "Unexpected error occurred."),
      correlationId:
        data?.correlationId ??
        (error.response?.headers?.["x-correlation-id"] as string | undefined),
      fieldErrors: data?.fieldErrors,
    };
    return Promise.reject(apiError);
  }
);

/** Install the mock adapter in dev/test when enabled. */
export async function setupMockApi(): Promise<void> {
  if (!USE_MOCK) return;
  const { installMockAdapter } = await import("@/mocks/mockAdapter");
  installMockAdapter(apiClient);
}

