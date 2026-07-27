export const ORDER_STATUSES = [
  "PLACED",
  "RESTAURANT_ACCEPTED",
  "PREPARING",
  "READY_FOR_PICKUP",
  "COURIER_ASSIGNED",
  "PICKED_UP",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface CourierInfo {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  rating: number;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  restaurantId: string;
  restaurantName: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  tip: number;
  discount: number;
  total: number;
  status: OrderStatus;
  deliveryAddress: string;
  phone: string;
  deliveryInstructions?: string;
  paymentMethod: PaymentMethod;
  courier?: CourierInfo;
  estimatedDeliveryTime?: string;
  timeline: OrderTimelineEvent[];
  createdAt: string;
  rejectionReason?: string;
}

export type PaymentMethod = "CARD" | "CASH" | "WALLET";

export interface CreateOrderRequest {
  restaurantId: string;
  items: { menuItemId: string; quantity: number }[];
  deliveryAddress: string;
  phone: string;
  deliveryInstructions?: string;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  tip: number;
}

