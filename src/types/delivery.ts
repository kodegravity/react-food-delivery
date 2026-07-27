import type { OrderStatus } from "./order";

export const DELIVERY_STATUSES = [
  "COURIER_ASSIGNED",
  "ARRIVED_AT_RESTAURANT",
  "PICKED_UP",
  "OUT_FOR_DELIVERY",
  "ARRIVED_AT_CUSTOMER",
  "DELIVERED",
] as const;

export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export interface Delivery {
  id: string;
  orderId: string;
  restaurantName: string;
  restaurantAddress: string;
  customerName: string;
  customerAddress: string;
  distanceKm: number;
  payout: number;
  estimatedDurationMinutes: number;
  orderStatus: OrderStatus;
  status: DeliveryStatus | "AVAILABLE";
  orderReady: boolean;
  tip?: number;
  completedAt?: string;
}

export interface CourierEarnings {
  today: number;
  week: number;
  month: number;
  totalDeliveries: number;
  totalDistanceKm: number;
  acceptanceRate: number;
  payouts: { date: string; amount: number; tips: number; bonuses: number; deliveries: number }[];
}

export interface CourierProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicle: string;
  licensePlate: string;
  rating: number;
}

