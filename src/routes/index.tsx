import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "@/layouts/AppLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { ROUTES } from "./paths";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { NotFoundPage, UnauthorizedPage } from "@/pages/ErrorPages";
import { RestaurantListPage } from "@/pages/customer/RestaurantListPage";
import { RestaurantMenuPage } from "@/pages/customer/RestaurantMenuPage";
import { CartPage } from "@/pages/customer/CartPage";
import { CheckoutPage } from "@/pages/customer/CheckoutPage";
import { OrderTrackingPage } from "@/pages/customer/OrderTrackingPage";
import { OrderHistoryPage } from "@/pages/customer/OrderHistoryPage";
import { CustomerProfilePage } from "@/pages/customer/CustomerProfilePage";
import { RestaurantDashboardPage } from "@/pages/restaurant/RestaurantDashboardPage";
import {
  RestaurantOrdersPage,
  RestaurantOrderDetailPage,
} from "@/pages/restaurant/RestaurantOrdersPage";
import { MenuManagementPage } from "@/pages/restaurant/MenuManagementPage";
import {
  RestaurantSettingsPage,
  RestaurantAnalyticsPage,
} from "@/pages/restaurant/RestaurantSettingsPage";
import { CourierDashboardPage } from "@/pages/courier/CourierDashboardPage";
import { AvailableDeliveriesPage } from "@/pages/courier/AvailableDeliveriesPage";
import { ActiveDeliveryPage } from "@/pages/courier/ActiveDeliveryPage";
import {
  CourierHistoryPage,
  CourierEarningsPage,
  CourierProfilePage,
} from "@/pages/courier/CourierExtrasPages";

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: ROUTES.login, element: <LoginPage /> },
      { path: ROUTES.register, element: <RegisterPage /> },
    ],
  },
  { path: ROUTES.unauthorized, element: <UnauthorizedPage /> },
  {
    element: <ProtectedRoute allowedRoles={["CUSTOMER"]} />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: ROUTES.customer.restaurants, element: <RestaurantListPage /> },
          { path: "/customer/restaurants/:restaurantId", element: <RestaurantMenuPage /> },
          { path: ROUTES.customer.cart, element: <CartPage /> },
          { path: ROUTES.customer.checkout, element: <CheckoutPage /> },
          { path: ROUTES.customer.orders, element: <OrderHistoryPage /> },
          { path: "/customer/orders/:orderId", element: <OrderTrackingPage /> },
          { path: ROUTES.customer.profile, element: <CustomerProfilePage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={["RESTAURANT"]} />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: ROUTES.restaurant.dashboard, element: <RestaurantDashboardPage /> },
          { path: ROUTES.restaurant.orders, element: <RestaurantOrdersPage /> },
          { path: "/restaurant/orders/:orderId", element: <RestaurantOrderDetailPage /> },
          { path: ROUTES.restaurant.menu, element: <MenuManagementPage /> },
          { path: ROUTES.restaurant.settings, element: <RestaurantSettingsPage /> },
          { path: ROUTES.restaurant.analytics, element: <RestaurantAnalyticsPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={["COURIER"]} />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: ROUTES.courier.dashboard, element: <CourierDashboardPage /> },
          { path: ROUTES.courier.deliveries, element: <AvailableDeliveriesPage /> },
          { path: "/courier/deliveries/:deliveryId", element: <ActiveDeliveryPage /> },
          { path: ROUTES.courier.history, element: <CourierHistoryPage /> },
          { path: ROUTES.courier.earnings, element: <CourierEarningsPage /> },
          { path: ROUTES.courier.profile, element: <CourierProfilePage /> },
        ],
      },
    ],
  },
  { path: "/", element: <Navigate to={ROUTES.login} replace /> },
  { path: "*", element: <NotFoundPage /> },
]);

