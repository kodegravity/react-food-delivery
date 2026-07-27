import type { OrderStatus } from "@/types/order";
import type { DeliveryStatus } from "@/types/delivery";

/** Valid restaurant-initiated order status transitions. */
export const RESTAURANT_TRANSITIONS: Partial<Record<OrderStatus, OrderStatus[]>> = {
  PLACED: ["RESTAURANT_ACCEPTED", "CANCELLED"],
  RESTAURANT_ACCEPTED: ["PREPARING"],
  PREPARING: ["READY_FOR_PICKUP"],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return RESTAURANT_TRANSITIONS[from]?.includes(to) ?? false;
}

/** Ordered courier delivery status flow. */
export const DELIVERY_FLOW: DeliveryStatus[] = [
  "COURIER_ASSIGNED",
  "ARRIVED_AT_RESTAURANT",
  "PICKED_UP",
  "OUT_FOR_DELIVERY",
  "ARRIVED_AT_CUSTOMER",
  "DELIVERED",
];

export function nextDeliveryStatus(current: DeliveryStatus): DeliveryStatus | null {
  const idx = DELIVERY_FLOW.indexOf(current);
  return idx >= 0 && idx < DELIVERY_FLOW.length - 1 ? DELIVERY_FLOW[idx + 1] : null;
}

export function canTransitionDelivery(from: DeliveryStatus, to: DeliveryStatus): boolean {
  return nextDeliveryStatus(from) === to;
}

export const DELIVERY_ACTION_LABELS: Record<DeliveryStatus, string> = {
  COURIER_ASSIGNED: "Assigned",
  ARRIVED_AT_RESTAURANT: "Arrived at Restaurant",
  PICKED_UP: "Order Picked Up",
  OUT_FOR_DELIVERY: "Start Delivery",
  ARRIVED_AT_CUSTOMER: "Arrived at Customer",
  DELIVERED: "Mark Delivered",
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PLACED: "Placed",
  RESTAURANT_ACCEPTED: "Accepted",
  PREPARING: "Preparing",
  READY_FOR_PICKUP: "Ready for Pickup",
  COURIER_ASSIGNED: "Courier Assigned",
  PICKED_UP: "Picked Up",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

