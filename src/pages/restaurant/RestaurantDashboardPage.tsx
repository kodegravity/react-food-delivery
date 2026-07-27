import { Link } from "react-router-dom";
import { useRestaurantOrders } from "@/hooks/queries";
import { useQuery } from "@tanstack/react-query";
import { restaurantsApi } from "@/api/restaurantsApi";
import { queryKeys } from "@/hooks/queries";
import { StatusBadge, ErrorState, SkeletonList } from "@/components/ui/Feedback";
import { formatCurrency, formatDate } from "@/utils/format";
import { ROUTES } from "@/routes/paths";

function StatCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-sm text-gray-500">{icon} {label}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

export function RestaurantDashboardPage() {
  const ordersQ = useRestaurantOrders();
  const analyticsQ = useQuery({
    queryKey: queryKeys.restaurantAnalytics,
    queryFn: restaurantsApi.getAnalytics,
  });

  if (ordersQ.isLoading || analyticsQ.isLoading) return <SkeletonList count={4} />;
  if (ordersQ.isError) return <ErrorState error={ordersQ.error} onRetry={() => ordersQ.refetch()} />;
  if (analyticsQ.isError) return <ErrorState error={analyticsQ.error} onRetry={() => analyticsQ.refetch()} />;

  const orders = ordersQ.data ?? [];
  const analytics = analyticsQ.data;
  const newOrders = orders.filter((o) => o.status === "PLACED");
  const activeOrders = orders.filter((o) =>
    ["RESTAURANT_ACCEPTED", "PREPARING", "READY_FOR_PICKUP"].includes(o.status)
  );
  const completed = orders.filter((o) => o.status === "DELIVERED");
  const cancelled = orders.filter((o) => o.status === "CANCELLED");
  const today = new Date().toDateString();
  const todayRevenue = orders
    .filter((o) => o.status !== "CANCELLED" && new Date(o.createdAt).toDateString() === today)
    .reduce((s, o) => s + o.total, 0);
  const maxRevenue = Math.max(...(analytics?.revenueByDay.map((d) => d.revenue) ?? [1]));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard icon="🆕" label="New orders" value={String(newOrders.length)} />
        <StatCard icon="🔥" label="Active" value={String(activeOrders.length)} />
        <StatCard icon="✅" label="Completed / ❌ Cancelled" value={`${completed.length} / ${cancelled.length}`} />
        <StatCard icon="💵" label="Today's revenue" value={formatCurrency(todayRevenue)} />
        <StatCard icon="⏱️" label="Avg prep time" value={`${analytics?.averagePreparationMinutes ?? "–"} min`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="mb-3 font-semibold text-gray-900">Revenue (last 7 days)</h2>
          <div className="flex h-40 items-end gap-2" role="img" aria-label="Revenue bar chart for the last 7 days">
            {analytics?.revenueByDay.map((d) => (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[10px] text-gray-500">{formatCurrency(d.revenue)}</span>
                <div
                  className="w-full rounded-t bg-orange-500"
                  style={{ height: `${(d.revenue / maxRevenue) * 100}%` }}
                  title={`${formatCurrency(d.revenue)} · ${d.orders} orders`}
                />
                <span className="text-[10px] text-gray-400">
                  {new Date(d.date).toLocaleDateString("en-US", { weekday: "short" })}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="mb-3 font-semibold text-gray-900">Popular menu items</h2>
          <ul className="space-y-2">
            {analytics?.popularItems.map((item, i) => (
              <li key={item.itemId} className="flex items-center justify-between text-sm">
                <span className="text-gray-700">{i + 1}. {item.name}</span>
                <span className="text-gray-500">{item.count} sold · {formatCurrency(item.revenue)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Recent orders</h2>
          <Link to={ROUTES.restaurant.orders} className="text-sm font-medium text-orange-600 hover:underline">
            View all
          </Link>
        </div>
        <ul className="divide-y divide-gray-100">
          {orders.slice(0, 5).map((o) => (
            <li key={o.id} className="flex items-center justify-between py-2.5 text-sm">
              <Link to={ROUTES.restaurant.order(o.id)} className="font-medium text-gray-900 hover:text-orange-600">
                {o.id} · {o.customerName}
              </Link>
              <div className="flex items-center gap-3">
                <span className="text-gray-500">{formatDate(o.createdAt)}</span>
                <span className="font-medium">{formatCurrency(o.total)}</span>
                <StatusBadge status={o.status} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

