import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { useCartStore, selectCartCount } from "@/store/cartStore";
import { ROUTES } from "@/routes/paths";
import { ToastContainer } from "@/components/ui/Toast";
import type { UserRole } from "@/types/auth";

interface NavItem {
  to: string;
  label: string;
  icon: string;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  CUSTOMER: [
    { to: ROUTES.customer.restaurants, label: "Restaurants", icon: "🍽️" },
    { to: ROUTES.customer.cart, label: "Cart", icon: "🛒" },
    { to: ROUTES.customer.orders, label: "Orders", icon: "📦" },
    { to: ROUTES.customer.profile, label: "Profile", icon: "👤" },
  ],
  RESTAURANT: [
    { to: ROUTES.restaurant.dashboard, label: "Dashboard", icon: "📊" },
    { to: ROUTES.restaurant.orders, label: "Orders", icon: "📦" },
    { to: ROUTES.restaurant.menu, label: "Menu", icon: "📋" },
    { to: ROUTES.restaurant.analytics, label: "Analytics", icon: "📈" },
    { to: ROUTES.restaurant.settings, label: "Settings", icon: "⚙️" },
  ],
  COURIER: [
    { to: ROUTES.courier.dashboard, label: "Dashboard", icon: "📊" },
    { to: ROUTES.courier.deliveries, label: "Deliveries", icon: "🛵" },
    { to: ROUTES.courier.history, label: "History", icon: "🕘" },
    { to: ROUTES.courier.earnings, label: "Earnings", icon: "💰" },
    { to: ROUTES.courier.profile, label: "Profile", icon: "👤" },
  ],
};

export function AppLayout() {
  const { user, logout } = useAuthStore();
  const cartItems = useCartStore((s) => s.items);
  const navigate = useNavigate();
  const nav = user ? NAV_BY_ROLE[user.role] : [];
  const cartCount = selectCartCount(cartItems);

  const handleLogout = () => {
    logout();
    navigate(ROUTES.login);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <span className="text-lg font-bold text-orange-600">🍔 FoodDash</span>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-gray-600 sm:block">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl">
        {/* Sidebar (desktop) */}
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-56 shrink-0 border-r border-gray-200 bg-white p-4 md:block">
          <nav aria-label="Main navigation" className="space-y-1">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive ? "bg-orange-50 text-orange-700" : "text-gray-700 hover:bg-gray-100"
                  }`
                }
              >
                <span aria-hidden>{item.icon}</span>
                {item.label}
                {item.label === "Cart" && cartCount > 0 && (
                  <span className="ml-auto rounded-full bg-orange-600 px-2 py-0.5 text-xs text-white">
                    {cartCount}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1 p-4 pb-20 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-gray-200 bg-white md:hidden"
      >
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `relative flex flex-1 flex-col items-center gap-0.5 py-2 text-xs ${
                isActive ? "text-orange-600" : "text-gray-500"
              }`
            }
          >
            <span aria-hidden className="text-lg">{item.icon}</span>
            {item.label}
            {item.label === "Cart" && cartCount > 0 && (
              <span className="absolute right-1/4 top-1 rounded-full bg-orange-600 px-1.5 text-[10px] text-white">
                {cartCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <ToastContainer />
    </div>
  );
}

