import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { deliveriesApi } from "@/api/deliveriesApi";
import { queryKeys, useActiveDelivery, useAvailableDeliveries } from "@/hooks/queries";
import { useCourierStore } from "@/store/courierStore";
import { ErrorState, SkeletonList, Badge } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDistance } from "@/utils/format";
import { ROUTES } from "@/routes/paths";

export function CourierDashboardPage() {
  const { online, setOnline } = useCourierStore();
  const activeQ = useActiveDelivery();
  const availableQ = useAvailableDeliveries();
  const earningsQ = useQuery({ queryKey: queryKeys.earnings, queryFn: deliveriesApi.earnings });
  const historyQ = useQuery({ queryKey: queryKeys.deliveryHistory, queryFn: deliveriesApi.history });

  if (activeQ.isLoading || earningsQ.isLoading) return <SkeletonList count={4} />;
  if (earningsQ.isError) return <ErrorState error={earningsQ.error} onRetry={() => earningsQ.refetch()} />;

  const earnings = earningsQ.data;
  const active = activeQ.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Courier dashboard</h1>
        <button
          role="switch"
          aria-checked={online}
          onClick={() => setOnline(!online)}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            online ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"
          }`}
        >
          <span className={`h-2.5 w-2.5 rounded-full ${online ? "bg-green-500" : "bg-gray-400"}`} />
          {online ? "Online" : "Offline"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">💰 Today's earnings</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{formatCurrency(earnings?.today ?? 0)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">✅ Completed deliveries</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{historyQ.data?.length ?? 0}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">🛣️ Total distance</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{formatDistance(earnings?.totalDistanceKm ?? 0)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">📈 Acceptance rate</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{Math.round((earnings?.acceptanceRate ?? 0) * 100)}%</p>
        </div>
      </div>

      {active ? (
        <div className="space-y-2 rounded-xl border-2 border-orange-500 bg-orange-50 p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">🛵 Current delivery</h2>
            <Badge color="orange">{active.status}</Badge>
          </div>
          <p className="text-sm text-gray-600">
            {active.restaurantName} → {active.customerName} · {formatDistance(active.distanceKm)} ·{" "}
            {formatCurrency(active.payout)}
          </p>
          <Link to={ROUTES.courier.delivery(active.id)}>
            <Button size="sm">Open delivery</Button>
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-500">
          No active delivery. {online ? "Check available deliveries below." : "Go online to receive deliveries."}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Available deliveries ({availableQ.data?.length ?? 0})</h2>
          <Link to={ROUTES.courier.deliveries} className="text-sm font-medium text-orange-600 hover:underline">
            View all
          </Link>
        </div>
        {availableQ.data?.slice(0, 3).map((d) => (
          <p key={d.id} className="border-t border-gray-100 py-2 text-sm text-gray-600">
            {d.restaurantName} → {d.customerAddress} · {formatDistance(d.distanceKm)} · <span className="font-semibold">{formatCurrency(d.payout)}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

