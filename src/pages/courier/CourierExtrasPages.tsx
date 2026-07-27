import { useQuery } from "@tanstack/react-query";
import { deliveriesApi } from "@/api/deliveriesApi";
import { queryKeys } from "@/hooks/queries";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { EmptyState, ErrorState, SkeletonList } from "@/components/ui/Feedback";
import { formatCurrency, formatDate, formatDistance } from "@/utils/format";
import type { Delivery } from "@/types/delivery";

export function CourierHistoryPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.deliveryHistory,
    queryFn: deliveriesApi.history,
  });

  if (isLoading) return <SkeletonList count={3} />;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!data || data.length === 0) {
    return <EmptyState icon="🕘" title="No completed deliveries yet" description="Your delivery history will appear here." />;
  }

  const columns: Column<Delivery>[] = [
    { header: "Order", render: (d) => d.orderId },
    { header: "Route", render: (d) => `${d.restaurantName} → ${d.customerAddress}` },
    { header: "Distance", render: (d) => formatDistance(d.distanceKm) },
    { header: "Payout", render: (d) => formatCurrency(d.payout), className: "font-medium" },
    { header: "Tip", render: (d) => (d.tip ? formatCurrency(d.tip) : "—") },
    { header: "Completed", render: (d) => (d.completedAt ? formatDate(d.completedAt) : "—") },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Delivery history</h1>
      <DataTable columns={columns} rows={data} rowKey={(d) => d.id} />
    </div>
  );
}

export function CourierEarningsPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.earnings,
    queryFn: deliveriesApi.earnings,
  });

  if (isLoading) return <SkeletonList count={3} />;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Earnings</h1>
      <div className="grid grid-cols-3 gap-4">
        {([
          ["Today", data.today],
          ["This week", data.week],
          ["This month", data.month],
        ] as const).map(([label, value]) => (
          <div key={label} className="rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">{formatCurrency(value)}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="mb-3 font-semibold text-gray-900">Recent payouts</h2>
        <ul className="divide-y divide-gray-100 text-sm">
          {data.payouts.map((p) => (
            <li key={p.date} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <span className="text-gray-600">{formatDate(p.date)} · {p.deliveries} deliveries</span>
              <span className="text-gray-500">
                Tips {formatCurrency(p.tips)} · Bonuses {formatCurrency(p.bonuses)} ·{" "}
                <span className="font-semibold text-gray-900">{formatCurrency(p.amount)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function CourierProfilePage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.courierProfile,
    queryFn: deliveriesApi.profile,
  });

  if (isLoading) return <SkeletonList count={2} />;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!data) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
      <div className="space-y-1 rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="font-semibold text-gray-900">{data.name} · ★ {data.rating}</h2>
        <p className="text-sm text-gray-600">{data.email}</p>
        <p className="text-sm text-gray-500">{data.phone}</p>
      </div>
      <div className="space-y-1 rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="font-semibold text-gray-900">Vehicle</h2>
        <p className="text-sm text-gray-600">🚲 {data.vehicle}</p>
        <p className="text-sm text-gray-500">Plate: {data.licensePlate}</p>
      </div>
    </div>
  );
}

