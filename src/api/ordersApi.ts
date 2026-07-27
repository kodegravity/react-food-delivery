import { apiClient } from "./client";
import type { CreateOrderRequest, Order, OrderStatus } from "@/types/order";

export const ordersApi = {
  create: async (body: CreateOrderRequest): Promise<Order> =>
    (await apiClient.post<Order>("/orders", body)).data,
  getById: async (orderId: string): Promise<Order> =>
    (await apiClient.get<Order>(`/orders/${orderId}`)).data,
  myOrders: async (): Promise<Order[]> => (await apiClient.get<Order[]>("/orders/me")).data,
  updateStatus: async (
    orderId: string,
    status: OrderStatus,
    rejectionReason?: string
  ): Promise<Order> =>
    (await apiClient.patch<Order>(`/orders/${orderId}/status`, { status, rejectionReason })).data,
  cancel: async (orderId: string): Promise<Order> =>
    (
      await apiClient.patch<Order>(`/orders/${orderId}/status`, {
        status: "CANCELLED",
        rejectionReason: "Cancelled by customer",
      })
    ).data,
};

