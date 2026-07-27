import type { Restaurant, MenuCategory, MenuItem, RestaurantSettings, RestaurantAnalytics } from "@/types/restaurant";
import type { Order } from "@/types/order";
import type { Delivery, CourierEarnings, CourierProfile } from "@/types/delivery";
import type { User } from "@/types/auth";

const img = (seed: string) => `https://picsum.photos/seed/${seed}/400/300`;

export const mockUsers: (User & { password: string })[] = [
  { id: "u-1", name: "Alice Customer", email: "customer@demo.com", password: "password123", phone: "+1 555 0101", role: "CUSTOMER" },
  { id: "u-2", name: "Bella Trattoria", email: "restaurant@demo.com", password: "password123", phone: "+1 555 0102", role: "RESTAURANT" },
  { id: "u-3", name: "Carl Courier", email: "courier@demo.com", password: "password123", phone: "+1 555 0103", role: "COURIER" },
];

export const mockRestaurants: Restaurant[] = [
  { id: "r-1", name: "Bella Trattoria", cuisine: "Italian", rating: 4.7, reviewCount: 812, deliveryFee: 2.99, minOrder: 15, deliveryTimeMinutes: 30, imageUrl: img("italian"), isOpen: true, address: "12 Olive St", description: "Handmade pasta and wood-fired pizza." },
  { id: "r-2", name: "Sakura Sushi", cuisine: "Japanese", rating: 4.9, reviewCount: 1204, deliveryFee: 3.99, minOrder: 20, deliveryTimeMinutes: 40, imageUrl: img("sushi"), isOpen: true, address: "88 Cherry Ave", description: "Fresh sushi and sashimi daily." },
  { id: "r-3", name: "Taco Loco", cuisine: "Mexican", rating: 4.4, reviewCount: 640, deliveryFee: 1.99, minOrder: 10, deliveryTimeMinutes: 25, imageUrl: img("taco"), isOpen: true, address: "5 Fiesta Blvd", description: "Street tacos, burritos and margaritas." },
  { id: "r-4", name: "Golden Dragon", cuisine: "Chinese", rating: 4.2, reviewCount: 450, deliveryFee: 2.49, minOrder: 12, deliveryTimeMinutes: 35, imageUrl: img("chinese"), isOpen: true, address: "42 Dragon Way", description: "Cantonese classics and dim sum." },
  { id: "r-5", name: "Burger Barn", cuisine: "American", rating: 4.0, reviewCount: 980, deliveryFee: 0.99, minOrder: 8, deliveryTimeMinutes: 20, imageUrl: img("burger"), isOpen: true, address: "7 Grill Rd", description: "Smash burgers and loaded fries." },
  { id: "r-6", name: "Curry House", cuisine: "Indian", rating: 4.6, reviewCount: 720, deliveryFee: 2.99, minOrder: 15, deliveryTimeMinutes: 45, imageUrl: img("curry"), isOpen: false, address: "23 Spice Ln", description: "Rich curries and fresh naan." },
  { id: "r-7", name: "Pho Corner", cuisine: "Vietnamese", rating: 4.5, reviewCount: 310, deliveryFee: 2.49, minOrder: 12, deliveryTimeMinutes: 30, imageUrl: img("pho"), isOpen: true, address: "9 Noodle St", description: "Steaming pho and banh mi." },
  { id: "r-8", name: "Athens Grill", cuisine: "Greek", rating: 4.3, reviewCount: 275, deliveryFee: 3.49, minOrder: 14, deliveryTimeMinutes: 35, imageUrl: img("greek"), isOpen: true, address: "31 Aegean Ave", description: "Gyros, souvlaki and fresh salads." },
];

export const mockCategories: Record<string, MenuCategory[]> = {
  "r-1": [
    { id: "c-1", name: "Pizza", sortOrder: 1 },
    { id: "c-2", name: "Pasta", sortOrder: 2 },
    { id: "c-3", name: "Desserts", sortOrder: 3 },
  ],
};

export const mockMenuItems: MenuItem[] = [
  { id: "m-1", restaurantId: "r-1", categoryId: "c-1", name: "Margherita", description: "San Marzano tomatoes, mozzarella, basil", price: 12.5, imageUrl: img("margherita"), available: true, vegetarian: true, preparationTimeMinutes: 15 },
  { id: "m-2", restaurantId: "r-1", categoryId: "c-1", name: "Diavola", description: "Spicy salami, chili oil, mozzarella", price: 14.9, imageUrl: img("diavola"), available: true, vegetarian: false, preparationTimeMinutes: 15 },
  { id: "m-3", restaurantId: "r-1", categoryId: "c-2", name: "Carbonara", description: "Guanciale, pecorino, egg yolk", price: 13.9, imageUrl: img("carbonara"), available: true, vegetarian: false, preparationTimeMinutes: 12 },
  { id: "m-4", restaurantId: "r-1", categoryId: "c-2", name: "Pesto Genovese", description: "Basil pesto, pine nuts, parmesan", price: 12.9, imageUrl: img("pesto"), available: false, vegetarian: true, preparationTimeMinutes: 12 },
  { id: "m-5", restaurantId: "r-1", categoryId: "c-3", name: "Tiramisu", description: "Espresso-soaked ladyfingers, mascarpone", price: 6.5, imageUrl: img("tiramisu"), available: true, vegetarian: true, preparationTimeMinutes: 5 },
];

// Generic menu for other restaurants
for (const r of mockRestaurants.slice(1)) {
  mockCategories[r.id] = [
    { id: `${r.id}-c1`, name: "Mains", sortOrder: 1 },
    { id: `${r.id}-c2`, name: "Sides", sortOrder: 2 },
  ];
  mockMenuItems.push(
    { id: `${r.id}-m1`, restaurantId: r.id, categoryId: `${r.id}-c1`, name: `${r.cuisine} Special`, description: `Signature ${r.cuisine.toLowerCase()} dish`, price: 15.9, imageUrl: img(`${r.id}-special`), available: true, vegetarian: false, preparationTimeMinutes: 20 },
    { id: `${r.id}-m2`, restaurantId: r.id, categoryId: `${r.id}-c1`, name: `Veggie ${r.cuisine} Bowl`, description: "Seasonal vegetables, house sauce", price: 12.5, imageUrl: img(`${r.id}-veggie`), available: true, vegetarian: true, preparationTimeMinutes: 15 },
    { id: `${r.id}-m3`, restaurantId: r.id, categoryId: `${r.id}-c2`, name: "House Side", description: "Chef's choice side dish", price: 5.5, imageUrl: img(`${r.id}-side`), available: true, vegetarian: true, preparationTimeMinutes: 8 }
  );
}

const now = Date.now();
const ago = (mins: number) => new Date(now - mins * 60_000).toISOString();

export const mockOrders: Order[] = [
  {
    id: "o-1001", customerId: "u-1", customerName: "Alice Customer", restaurantId: "r-1", restaurantName: "Bella Trattoria",
    items: [
      { menuItemId: "m-1", name: "Margherita", quantity: 1, unitPrice: 12.5 },
      { menuItemId: "m-5", name: "Tiramisu", quantity: 2, unitPrice: 6.5 },
    ],
    subtotal: 25.5, deliveryFee: 2.99, tip: 3, discount: 0, total: 31.49,
    status: "OUT_FOR_DELIVERY", deliveryAddress: "100 Main St, Apt 4B", phone: "+1 555 0101",
    paymentMethod: "CARD",
    courier: { id: "u-3", name: "Carl Courier", phone: "+1 555 0103", vehicle: "Bike", rating: 4.8 },
    estimatedDeliveryTime: new Date(now + 15 * 60_000).toISOString(),
    timeline: [
      { status: "PLACED", timestamp: ago(45) },
      { status: "RESTAURANT_ACCEPTED", timestamp: ago(42) },
      { status: "PREPARING", timestamp: ago(38) },
      { status: "READY_FOR_PICKUP", timestamp: ago(20) },
      { status: "COURIER_ASSIGNED", timestamp: ago(18) },
      { status: "PICKED_UP", timestamp: ago(10) },
      { status: "OUT_FOR_DELIVERY", timestamp: ago(8) },
    ],
    createdAt: ago(45),
  },
  {
    id: "o-1002", customerId: "u-1", customerName: "Alice Customer", restaurantId: "r-3", restaurantName: "Taco Loco",
    items: [{ menuItemId: "r-3-m1", name: "Mexican Special", quantity: 2, unitPrice: 15.9 }],
    subtotal: 31.8, deliveryFee: 1.99, tip: 2, discount: 3, total: 32.79,
    status: "DELIVERED", deliveryAddress: "100 Main St, Apt 4B", phone: "+1 555 0101",
    paymentMethod: "WALLET",
    timeline: [
      { status: "PLACED", timestamp: ago(60 * 26) },
      { status: "DELIVERED", timestamp: ago(60 * 25) },
    ],
    createdAt: ago(60 * 26),
  },
  {
    id: "o-2001", customerId: "u-9", customerName: "Bob Diner", restaurantId: "r-1", restaurantName: "Bella Trattoria",
    items: [{ menuItemId: "m-2", name: "Diavola", quantity: 1, unitPrice: 14.9 }],
    subtotal: 14.9, deliveryFee: 2.99, tip: 0, discount: 0, total: 17.89,
    status: "PLACED", deliveryAddress: "22 Elm St", phone: "+1 555 0202",
    paymentMethod: "CASH",
    timeline: [{ status: "PLACED", timestamp: ago(3) }],
    createdAt: ago(3),
  },
  {
    id: "o-2002", customerId: "u-8", customerName: "Cara Foodie", restaurantId: "r-1", restaurantName: "Bella Trattoria",
    items: [
      { menuItemId: "m-3", name: "Carbonara", quantity: 2, unitPrice: 13.9 },
      { menuItemId: "m-5", name: "Tiramisu", quantity: 1, unitPrice: 6.5 },
    ],
    subtotal: 34.3, deliveryFee: 2.99, tip: 4, discount: 0, total: 41.29,
    status: "PREPARING", deliveryAddress: "9 Oak Ave", phone: "+1 555 0303",
    paymentMethod: "CARD",
    timeline: [
      { status: "PLACED", timestamp: ago(20) },
      { status: "RESTAURANT_ACCEPTED", timestamp: ago(18) },
      { status: "PREPARING", timestamp: ago(15) },
    ],
    createdAt: ago(20),
  },
];

export const mockDeliveries: Delivery[] = [
  { id: "d-1", orderId: "o-1001", restaurantName: "Bella Trattoria", restaurantAddress: "12 Olive St", customerName: "Alice Customer", customerAddress: "100 Main St, Apt 4B", distanceKm: 3.2, payout: 6.5, estimatedDurationMinutes: 18, orderStatus: "OUT_FOR_DELIVERY", status: "OUT_FOR_DELIVERY", orderReady: true, tip: 3 },
  { id: "d-2", orderId: "o-3001", restaurantName: "Sakura Sushi", restaurantAddress: "88 Cherry Ave", customerName: "Dan Hungry", customerAddress: "55 Pine Rd", distanceKm: 2.1, payout: 5.25, estimatedDurationMinutes: 14, orderStatus: "READY_FOR_PICKUP", status: "AVAILABLE", orderReady: true },
  { id: "d-3", orderId: "o-3002", restaurantName: "Burger Barn", restaurantAddress: "7 Grill Rd", customerName: "Eve Snacker", customerAddress: "18 Birch Blvd", distanceKm: 4.8, payout: 8.1, estimatedDurationMinutes: 25, orderStatus: "PREPARING", status: "AVAILABLE", orderReady: false },
  { id: "d-4", orderId: "o-3003", restaurantName: "Pho Corner", restaurantAddress: "9 Noodle St", customerName: "Frank Eater", customerAddress: "77 Cedar Ct", distanceKm: 1.4, payout: 4.75, estimatedDurationMinutes: 10, orderStatus: "READY_FOR_PICKUP", status: "AVAILABLE", orderReady: true },
  { id: "d-90", orderId: "o-0900", restaurantName: "Taco Loco", restaurantAddress: "5 Fiesta Blvd", customerName: "Gina Muncher", customerAddress: "3 Maple Dr", distanceKm: 2.9, payout: 6.0, estimatedDurationMinutes: 16, orderStatus: "DELIVERED", status: "DELIVERED", orderReady: true, tip: 2.5, completedAt: ago(60 * 20) },
];

export const mockEarnings: CourierEarnings = {
  today: 42.5,
  week: 318.75,
  month: 1240.1,
  totalDeliveries: 342,
  totalDistanceKm: 1180.4,
  acceptanceRate: 0.92,
  payouts: [
    { date: ago(60 * 24 * 1), amount: 58.2, tips: 9.5, bonuses: 5, deliveries: 9 },
    { date: ago(60 * 24 * 2), amount: 44.1, tips: 6.25, bonuses: 0, deliveries: 7 },
    { date: ago(60 * 24 * 3), amount: 61.9, tips: 12.0, bonuses: 10, deliveries: 10 },
    { date: ago(60 * 24 * 4), amount: 39.75, tips: 4.5, bonuses: 0, deliveries: 6 },
  ],
};

export const mockCourierProfile: CourierProfile = {
  id: "u-3",
  name: "Carl Courier",
  email: "courier@demo.com",
  phone: "+1 555 0103",
  vehicle: "Bike",
  licensePlate: "N/A",
  rating: 4.8,
};

export const mockSettings: RestaurantSettings = {
  name: "Bella Trattoria",
  description: "Handmade pasta and wood-fired pizza.",
  cuisine: "Italian",
  address: "12 Olive St",
  deliveryFee: 2.99,
  minOrder: 15,
  deliveryRadiusKm: 6,
  isOpen: true,
  openingHours: [
    { day: "Mon-Fri", open: "11:00", close: "22:00" },
    { day: "Sat-Sun", open: "12:00", close: "23:00" },
  ],
};

export const mockAnalytics: RestaurantAnalytics = {
  revenueByDay: Array.from({ length: 7 }, (_, i) => ({
    date: ago(60 * 24 * (6 - i)),
    revenue: 320 + Math.round(Math.sin(i) * 90 + i * 25),
    orders: 18 + i * 2,
  })),
  cancellationRate: 0.04,
  popularItems: [
    { itemId: "m-1", name: "Margherita", count: 142, revenue: 1775 },
    { itemId: "m-3", name: "Carbonara", count: 98, revenue: 1362.2 },
    { itemId: "m-5", name: "Tiramisu", count: 76, revenue: 494 },
  ],
  averagePreparationMinutes: 16,
};

