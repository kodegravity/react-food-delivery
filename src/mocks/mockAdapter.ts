import type { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from "axios";
import { AxiosError, AxiosHeaders } from "axios";
import {
  mockUsers,
  mockRestaurants,
  mockCategories,
  mockMenuItems,
  mockOrders,
  mockDeliveries,
  mockEarnings,
  mockCourierProfile,
  mockSettings,
  mockAnalytics,
} from "./data";
import type { Order, OrderStatus, CreateOrderRequest } from "@/types/order";
import type { Delivery, DeliveryStatus } from "@/types/delivery";
import type { Restaurant, RestaurantListParams, RestaurantSettings } from "@/types/restaurant";
import { canTransition, canTransitionDelivery } from "@/utils/statusTransitions";

/** Mutable in-memory state so mutations persist during a session. */
const db = {
  users: [...mockUsers],
  restaurants: [...mockRestaurants],
  categories: { ...mockCategories },
  menuItems: [...mockMenuItems],
  orders: [...mockOrders],
  deliveries: [...mockDeliveries],
  settings: { ...mockSettings },
};

/** Test hooks. */
export const mockDb = db;
export const mockConfig = {
  delayMs: import.meta.env.MODE === "test" ? 0 : 400,
  /** Force the next accept call to 409 (another courier grabbed it). */
  forceAcceptConflict: false,
  /** Force the next GET /restaurants to fail with 500. */
  forceServerError: false,
};

let idCounter = 5000;
const nextId = (prefix: string) => `${prefix}-${idCounter++}`;

function delay(): Promise<void> {
  return new Promise((r) => setTimeout(r, mockConfig.delayMs));
}

function respond<T>(config: InternalAxiosRequestConfig, status: number, data: T): AxiosResponse {
  return { data, status, statusText: "", headers: {}, config };
}

function fail(config: InternalAxiosRequestConfig, status: number, message: string, code?: string): never {
  const response: AxiosResponse = {
    data: { status, message, code },
    status,
    statusText: message,
    headers: {},
    config,
  };
  throw new AxiosError(message, String(status), config, undefined, response);
}

function parseBody<T>(config: InternalAxiosRequestConfig): T {
  if (typeof config.data === "string") return JSON.parse(config.data) as T;
  return (config.data ?? {}) as T;
}

function requireAuth(config: InternalAxiosRequestConfig): void {
  const headers = AxiosHeaders.from(config.headers);
  const auth = headers.get("Authorization");
  if (!auth || !String(auth).startsWith("Bearer ")) {
    fail(config, 401, "Unauthorized");
  }
}

function makeToken(userId: string): string {
  // Unsigned mock JWT — payload only, good enough for a demo.
  const payload = btoa(JSON.stringify({ sub: userId, exp: Math.floor(Date.now() / 1000) + 3600 }));
  return `mock.${payload}.signature`;
}

function listRestaurants(params: RestaurantListParams) {
  let items: Restaurant[] = [...db.restaurants];
  const search = params.search?.toLowerCase().trim();
  if (search) {
    items = items.filter(
      (r) => r.name.toLowerCase().includes(search) || r.cuisine.toLowerCase().includes(search)
    );
  }
  if (params.minRating) items = items.filter((r) => r.rating >= Number(params.minRating));
  if (params.maxDeliveryFee)
    items = items.filter((r) => r.deliveryFee <= Number(params.maxDeliveryFee));
  if (params.maxDeliveryTime)
    items = items.filter((r) => r.deliveryTimeMinutes <= Number(params.maxDeliveryTime));
  switch (params.sortBy) {
    case "rating":
      items.sort((a, b) => b.rating - a.rating);
      break;
    case "deliveryFee":
      items.sort((a, b) => a.deliveryFee - b.deliveryFee);
      break;
    case "deliveryTime":
      items.sort((a, b) => a.deliveryTimeMinutes - b.deliveryTimeMinutes);
      break;
    case "name":
      items.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }
  const page = Number(params.page ?? 1);
  const pageSize = Number(params.pageSize ?? 6);
  const totalItems = items.length;
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    page,
    pageSize,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
  };
}

function advanceOrderSimulation(order: Order): void {
  // Simulate the kitchen/courier moving orders forward over time while polling.
  const flow: OrderStatus[] = [
    "PLACED", "RESTAURANT_ACCEPTED", "PREPARING", "READY_FOR_PICKUP",
    "COURIER_ASSIGNED", "PICKED_UP", "OUT_FOR_DELIVERY", "DELIVERED",
  ];
  if (order.status === "CANCELLED" || order.status === "DELIVERED") return;
  const last = order.timeline[order.timeline.length - 1];
  const elapsed = Date.now() - new Date(last.timestamp).getTime();
  if (elapsed > 30_000) {
    const idx = flow.indexOf(order.status);
    if (idx >= 0 && idx < flow.length - 1) {
      order.status = flow[idx + 1];
      order.timeline.push({ status: order.status, timestamp: new Date().toISOString() });
    }
  }
}

async function handle(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  await delay();
  const method = (config.method ?? "get").toLowerCase();
  const url = (config.url ?? "").split("?")[0];
  const params = (config.params ?? {}) as RestaurantListParams;

  // ---- Auth ----
  if (method === "post" && url === "/auth/login") {
    const body = parseBody<{ email: string; password: string }>(config);
    const user = db.users.find((u) => u.email === body.email && u.password === body.password);
    if (!user) fail(config, 401, "Invalid email or password");
    const { password: _pw, ...safe } = user;
    void _pw;
    return respond(config, 200, { token: makeToken(user.id), user: safe });
  }
  if (method === "post" && url === "/auth/register") {
    const body = parseBody<{ name: string; email: string; password: string; phone: string; role: string }>(config);
    if (db.users.some((u) => u.email === body.email)) {
      fail(config, 409, "An account with this email already exists");
    }
    const user = {
      id: nextId("u"),
      name: body.name,
      email: body.email,
      password: body.password,
      phone: body.phone,
      role: body.role as "CUSTOMER" | "RESTAURANT" | "COURIER",
    };
    db.users.push(user);
    const { password: _pw2, ...safe } = user;
    void _pw2;
    return respond(config, 201, { token: makeToken(user.id), user: safe });
  }

  requireAuth(config);

  // ---- Restaurants ----
  if (method === "get" && url === "/restaurants") {
    if (mockConfig.forceServerError) {
      mockConfig.forceServerError = false;
      fail(config, 500, "Internal server error");
    }
    return respond(config, 200, listRestaurants(params));
  }
  if (method === "get" && url === "/restaurants/me/orders") {
    return respond(config, 200, db.orders.filter((o) => o.restaurantId === "r-1"));
  }
  if (url === "/restaurants/me/settings") {
    if (method === "put") db.settings = parseBody<RestaurantSettings>(config);
    return respond(config, 200, db.settings);
  }
  if (method === "get" && url === "/restaurants/me/analytics") {
    return respond(config, 200, mockAnalytics);
  }
  let m = url.match(/^\/restaurants\/([^/]+)\/menu$/);
  if (method === "get" && m) {
    const restaurantId = m[1];
    return respond(config, 200, {
      categories: db.categories[restaurantId] ?? [],
      items: db.menuItems.filter((i) => i.restaurantId === restaurantId),
    });
  }
  m = url.match(/^\/restaurants\/([^/]+)$/);
  if (method === "get" && m) {
    const restaurant = db.restaurants.find((r) => r.id === m![1]);
    if (!restaurant) fail(config, 404, "Restaurant not found");
    return respond(config, 200, restaurant);
  }

  // ---- Orders ----
  if (method === "post" && url === "/orders") {
    const body = parseBody<CreateOrderRequest>(config);
    const restaurant = db.restaurants.find((r) => r.id === body.restaurantId);
    if (!restaurant) fail(config, 404, "Restaurant not found");
    const items = body.items.map((i) => {
      const menuItem = db.menuItems.find((mi) => mi.id === i.menuItemId);
      if (!menuItem) fail(config, 404, `Menu item ${i.menuItemId} not found`);
      return { menuItemId: i.menuItemId, name: menuItem.name, quantity: i.quantity, unitPrice: menuItem.price };
    });
    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    const discount = body.promoCode === "WELCOME10" ? Math.round(subtotal * 10) / 100 : 0;
    const order: Order = {
      id: nextId("o"),
      customerId: "u-1",
      customerName: "Alice Customer",
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      items,
      subtotal,
      deliveryFee: restaurant.deliveryFee,
      tip: body.tip,
      discount,
      total: Math.round((subtotal + restaurant.deliveryFee + body.tip - discount) * 100) / 100,
      status: "PLACED",
      deliveryAddress: body.deliveryAddress,
      phone: body.phone,
      deliveryInstructions: body.deliveryInstructions,
      paymentMethod: body.paymentMethod,
      timeline: [{ status: "PLACED", timestamp: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
    };
    db.orders.unshift(order);
    return respond(config, 201, order);
  }
  if (method === "get" && url === "/orders/me") {
    return respond(config, 200, db.orders.filter((o) => o.customerId === "u-1"));
  }
  m = url.match(/^\/orders\/([^/]+)\/status$/);
  if (method === "patch" && m) {
    const order = db.orders.find((o) => o.id === m![1]);
    if (!order) fail(config, 404, "Order not found");
    const body = parseBody<{ status: OrderStatus; rejectionReason?: string }>(config);
    const isCustomerCancel = body.status === "CANCELLED" && order.status === "PLACED";
    if (!isCustomerCancel && !canTransition(order.status, body.status)) {
      fail(config, 409, `Invalid transition ${order.status} → ${body.status}`, "INVALID_TRANSITION");
    }
    if (body.status === "CANCELLED" && !body.rejectionReason) {
      fail(config, 400, "A rejection reason is required");
    }
    order.status = body.status;
    if (body.rejectionReason) order.rejectionReason = body.rejectionReason;
    order.timeline.push({ status: body.status, timestamp: new Date().toISOString() });
    return respond(config, 200, order);
  }
  m = url.match(/^\/orders\/([^/]+)$/);
  if (method === "get" && m) {
    const order = db.orders.find((o) => o.id === m![1]);
    if (!order) fail(config, 404, "Order not found");
    advanceOrderSimulation(order);
    return respond(config, 200, order);
  }

  // ---- Deliveries / couriers ----
  if (method === "get" && url === "/couriers/me/available-deliveries") {
    return respond(config, 200, db.deliveries.filter((d) => d.status === "AVAILABLE"));
  }
  if (method === "get" && url === "/couriers/me/active-delivery") {
    const active = db.deliveries.find((d) => d.status !== "AVAILABLE" && d.status !== "DELIVERED");
    return respond(config, 200, active ?? null);
  }
  if (method === "get" && url === "/couriers/me/deliveries") {
    return respond(config, 200, db.deliveries.filter((d) => d.status === "DELIVERED"));
  }
  if (method === "get" && url === "/couriers/me/earnings") {
    return respond(config, 200, mockEarnings);
  }
  if (method === "get" && url === "/couriers/me/profile") {
    return respond(config, 200, mockCourierProfile);
  }
  m = url.match(/^\/deliveries\/([^/]+)\/accept$/);
  if (method === "post" && m) {
    const delivery = db.deliveries.find((d) => d.id === m![1]);
    if (!delivery) fail(config, 404, "Delivery not found");
    if (mockConfig.forceAcceptConflict || delivery.status !== "AVAILABLE") {
      mockConfig.forceAcceptConflict = false;
      if (delivery.status === "AVAILABLE") delivery.status = "COURIER_ASSIGNED"; // grabbed by someone else
      fail(config, 409, "This delivery was already accepted by another courier", "DELIVERY_TAKEN");
    }
    delivery.status = "COURIER_ASSIGNED";
    return respond(config, 200, delivery);
  }
  m = url.match(/^\/deliveries\/([^/]+)\/reject$/);
  if (method === "post" && m) {
    db.deliveries = db.deliveries.filter((d) => d.id !== m![1]);
    return respond(config, 204, undefined);
  }
  m = url.match(/^\/deliveries\/([^/]+)\/status$/);
  if (method === "patch" && m) {
    const delivery = db.deliveries.find((d) => d.id === m![1]);
    if (!delivery) fail(config, 404, "Delivery not found");
    const body = parseBody<{ status: DeliveryStatus }>(config);
    if (delivery.status === "AVAILABLE" || !canTransitionDelivery(delivery.status, body.status)) {
      fail(config, 409, `Invalid delivery transition ${delivery.status} → ${body.status}`);
    }
    delivery.status = body.status;
    if (body.status === "DELIVERED") delivery.completedAt = new Date().toISOString();
    return respond(config, 200, delivery);
  }
  m = url.match(/^\/deliveries\/([^/]+)\/location$/);
  if (method === "post" && m) {
    return respond(config, 202, undefined);
  }
  m = url.match(/^\/deliveries\/([^/]+)$/);
  if (method === "get" && m) {
    const delivery = db.deliveries.find((d) => d.id === m![1]);
    if (!delivery) fail(config, 404, "Delivery not found");
    return respond(config, 200, delivery);
  }

  // ---- Uploads ----
  if (method === "post" && url === "/uploads/presigned-url") {
    const body = parseBody<{ fileName: string; size: number }>(config);
    if (body.size > 5 * 1024 * 1024) fail(config, 413, "File exceeds the 5MB limit");
    return respond(config, 200, {
      uploadUrl: `https://mock-s3.local/upload/${encodeURIComponent(body.fileName)}`,
      fileUrl: `https://picsum.photos/seed/${encodeURIComponent(body.fileName)}/400/300`,
    });
  }

  fail(config, 404, `No mock handler for ${method.toUpperCase()} ${url}`);
}

export function installMockAdapter(instance: AxiosInstance): void {
  instance.defaults.adapter = (config) => handle(config as InternalAxiosRequestConfig);
}

/** Test helper to reset in-memory mock state. */
export function resetMockDb(): void {
  db.users = [...mockUsers];
  db.restaurants = [...mockRestaurants];
  db.orders = JSON.parse(JSON.stringify(mockOrders)) as Order[];
  db.deliveries = JSON.parse(JSON.stringify(mockDeliveries)) as Delivery[];
  db.settings = { ...mockSettings };
  mockConfig.forceAcceptConflict = false;
  mockConfig.forceServerError = false;
}

