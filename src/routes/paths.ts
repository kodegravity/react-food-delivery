import type { UserRole } from "@/types/auth";

export const ROUTES = {
  login: "/login",
  register: "/register",
  unauthorized: "/unauthorized",
  customer: {
    restaurants: "/customer/restaurants",
    restaurant: (id: string) => `/customer/restaurants/${id}`,
    cart: "/customer/cart",
    checkout: "/customer/checkout",
    orders: "/customer/orders",
    order: (id: string) => `/customer/orders/${id}`,
    profile: "/customer/profile",
  },
  restaurant: {
    dashboard: "/restaurant/dashboard",
    orders: "/restaurant/orders",
    order: (id: string) => `/restaurant/orders/${id}`,
    menu: "/restaurant/menu",
    settings: "/restaurant/settings",
    analytics: "/restaurant/analytics",
  },
  courier: {
    dashboard: "/courier/dashboard",
    deliveries: "/courier/deliveries",
    delivery: (id: string) => `/courier/deliveries/${id}`,
    history: "/courier/history",
    earnings: "/courier/earnings",
    profile: "/courier/profile",
  },
} as const;

export const HOME_BY_ROLE: Record<UserRole, string> = {
  CUSTOMER: ROUTES.customer.restaurants,
  RESTAURANT: ROUTES.restaurant.dashboard,
  COURIER: ROUTES.courier.dashboard,
};

