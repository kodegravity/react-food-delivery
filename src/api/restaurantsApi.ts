import { apiClient } from "./client";
import type {
  Paginated,
  Restaurant,
  RestaurantAnalytics,
  RestaurantListParams,
  RestaurantMenu,
  RestaurantSettings,
} from "@/types/restaurant";
import type { Order } from "@/types/order";

export const restaurantsApi = {
  list: async (params: RestaurantListParams): Promise<Paginated<Restaurant>> =>
    (await apiClient.get<Paginated<Restaurant>>("/restaurants", { params })).data,
  getById: async (restaurantId: string): Promise<Restaurant> =>
    (await apiClient.get<Restaurant>(`/restaurants/${restaurantId}`)).data,
  getMenu: async (restaurantId: string): Promise<RestaurantMenu> =>
    (await apiClient.get<RestaurantMenu>(`/restaurants/${restaurantId}/menu`)).data,
  myOrders: async (): Promise<Order[]> =>
    (await apiClient.get<Order[]>("/restaurants/me/orders")).data,
  getSettings: async (): Promise<RestaurantSettings> =>
    (await apiClient.get<RestaurantSettings>("/restaurants/me/settings")).data,
  updateSettings: async (body: RestaurantSettings): Promise<RestaurantSettings> =>
    (await apiClient.put<RestaurantSettings>("/restaurants/me/settings", body)).data,
  getAnalytics: async (): Promise<RestaurantAnalytics> =>
    (await apiClient.get<RestaurantAnalytics>("/restaurants/me/analytics")).data,
};

