import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { restaurantsApi } from "@/api/restaurantsApi";
import { ordersApi } from "@/api/ordersApi";
import { deliveriesApi } from "@/api/deliveriesApi";
import type { RestaurantListParams } from "@/types/restaurant";
import type { OrderStatus } from "@/types/order";
import type { DeliveryStatus } from "@/types/delivery";

export const queryKeys = {
  restaurants: (params: RestaurantListParams) => ["restaurants", params] as const,
  restaurant: (id: string) => ["restaurant", id] as const,
  menu: (id: string) => ["menu", id] as const,
  order: (id: string) => ["order", id] as const,
  myOrders: ["my-orders"] as const,
  restaurantOrders: ["restaurant-orders"] as const,
  restaurantSettings: ["restaurant-settings"] as const,
  restaurantAnalytics: ["restaurant-analytics"] as const,
  availableDeliveries: ["available-deliveries"] as const,
  activeDelivery: ["active-delivery"] as const,
  delivery: (id: string) => ["delivery", id] as const,
  deliveryHistory: ["delivery-history"] as const,
  earnings: ["earnings"] as const,
  courierProfile: ["courier-profile"] as const,
};

export function useRestaurants(params: RestaurantListParams) {
  return useQuery({
    queryKey: queryKeys.restaurants(params),
    queryFn: () => restaurantsApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useRestaurant(id: string) {
  return useQuery({ queryKey: queryKeys.restaurant(id), queryFn: () => restaurantsApi.getById(id) });
}

export function useMenu(restaurantId: string) {
  return useQuery({ queryKey: queryKeys.menu(restaurantId), queryFn: () => restaurantsApi.getMenu(restaurantId) });
}

export function useOrder(orderId: string, poll = false) {
  return useQuery({
    queryKey: queryKeys.order(orderId),
    queryFn: () => ordersApi.getById(orderId),
    refetchInterval: poll ? 10_000 : false,
  });
}

export function useMyOrders() {
  return useQuery({ queryKey: queryKeys.myOrders, queryFn: ordersApi.myOrders });
}

export function useRestaurantOrders() {
  return useQuery({
    queryKey: queryKeys.restaurantOrders,
    queryFn: restaurantsApi.myOrders,
    refetchInterval: 15_000,
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, status, rejectionReason }: { orderId: string; status: OrderStatus; rejectionReason?: string }) =>
      ordersApi.updateStatus(orderId, status, rejectionReason),
    onSuccess: (order) => {
      qc.invalidateQueries({ queryKey: queryKeys.restaurantOrders });
      qc.invalidateQueries({ queryKey: queryKeys.order(order.id) });
      qc.invalidateQueries({ queryKey: queryKeys.myOrders });
    },
  });
}

export function useAvailableDeliveries() {
  return useQuery({
    queryKey: queryKeys.availableDeliveries,
    queryFn: deliveriesApi.available,
    refetchInterval: 15_000,
  });
}

export function useActiveDelivery() {
  return useQuery({ queryKey: queryKeys.activeDelivery, queryFn: deliveriesApi.active });
}

export function useDelivery(deliveryId: string) {
  return useQuery({ queryKey: queryKeys.delivery(deliveryId), queryFn: () => deliveriesApi.getById(deliveryId) });
}

export function useUpdateDeliveryStatus(deliveryId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (status: DeliveryStatus) => deliveriesApi.updateStatus(deliveryId, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.delivery(deliveryId) });
      qc.invalidateQueries({ queryKey: queryKeys.activeDelivery });
      qc.invalidateQueries({ queryKey: queryKeys.deliveryHistory });
    },
  });
}

