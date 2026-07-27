export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  reviewCount: number;
  deliveryFee: number;
  minOrder: number;
  deliveryTimeMinutes: number;
  imageUrl: string;
  isOpen: boolean;
  address: string;
  description: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  sortOrder: number;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  available: boolean;
  vegetarian: boolean;
  preparationTimeMinutes: number;
}

export interface RestaurantMenu {
  categories: MenuCategory[];
  items: MenuItem[];
}

export interface RestaurantListParams {
  search?: string;
  minRating?: number;
  maxDeliveryFee?: number;
  maxDeliveryTime?: number;
  sortBy?: "rating" | "deliveryFee" | "deliveryTime" | "name";
  page?: number;
  pageSize?: number;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface RestaurantSettings {
  name: string;
  description: string;
  cuisine: string;
  address: string;
  deliveryFee: number;
  minOrder: number;
  deliveryRadiusKm: number;
  isOpen: boolean;
  openingHours: { day: string; open: string; close: string }[];
}

export interface RestaurantAnalytics {
  revenueByDay: { date: string; revenue: number; orders: number }[];
  cancellationRate: number;
  popularItems: { itemId: string; name: string; count: number; revenue: number }[];
  averagePreparationMinutes: number;
}

