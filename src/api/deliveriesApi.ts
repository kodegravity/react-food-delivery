import { apiClient } from "./client";
import type { CourierEarnings, CourierProfile, Delivery, DeliveryStatus } from "@/types/delivery";

export const deliveriesApi = {
  available: async (): Promise<Delivery[]> =>
    (await apiClient.get<Delivery[]>("/couriers/me/available-deliveries")).data,
  active: async (): Promise<Delivery | null> =>
    (await apiClient.get<Delivery | null>("/couriers/me/active-delivery")).data,
  history: async (): Promise<Delivery[]> =>
    (await apiClient.get<Delivery[]>("/couriers/me/deliveries")).data,
  getById: async (deliveryId: string): Promise<Delivery> =>
    (await apiClient.get<Delivery>(`/deliveries/${deliveryId}`)).data,
  accept: async (deliveryId: string): Promise<Delivery> =>
    (await apiClient.post<Delivery>(`/deliveries/${deliveryId}/accept`)).data,
  reject: async (deliveryId: string): Promise<void> => {
    await apiClient.post(`/deliveries/${deliveryId}/reject`);
  },
  updateStatus: async (deliveryId: string, status: DeliveryStatus): Promise<Delivery> =>
    (await apiClient.patch<Delivery>(`/deliveries/${deliveryId}/status`, { status })).data,
  sendLocation: async (
    deliveryId: string,
    location: { latitude: number; longitude: number }
  ): Promise<void> => {
    await apiClient.post(`/deliveries/${deliveryId}/location`, location);
  },
  earnings: async (): Promise<CourierEarnings> =>
    (await apiClient.get<CourierEarnings>("/couriers/me/earnings")).data,
  profile: async (): Promise<CourierProfile> =>
    (await apiClient.get<CourierProfile>("/couriers/me/profile")).data,
};

