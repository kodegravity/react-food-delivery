import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deliveriesApi } from "@/api/deliveriesApi";
import { queryKeys, useAvailableDeliveries } from "@/hooks/queries";
import { useCourierStore } from "@/store/courierStore";
import { Badge, EmptyState, ErrorState, SkeletonList } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";
import { formatCurrency, formatDistance } from "@/utils/format";
import { ROUTES } from "@/routes/paths";
import { isApiError } from "@/types/api";
import type { Delivery } from "@/types/delivery";

function DeliveryCard({ delivery }: { delivery: Delivery }) {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const acceptMutation = useMutation({
    mutationFn: () => deliveriesApi.accept(delivery.id),
    onSuccess: (d) => {
      toast("Delivery accepted!", "success");
      qc.invalidateQueries({ queryKey: queryKeys.availableDeliveries });
      qc.invalidateQueries({ queryKey: queryKeys.activeDelivery });
      navigate(ROUTES.courier.delivery(d.id));
    },
    onError: (e) => {
      // 409 → another courier grabbed it first
      if (isApiError(e) && e.status === 409) {
        toast("Too late — another courier accepted this delivery.", "error");
        qc.invalidateQueries({ queryKey: queryKeys.availableDeliveries });
      } else {
        toast(isApiError(e) ? e.message : "Could not accept the delivery", "error");
      }
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => deliveriesApi.reject(delivery.id),
    onSuccess: () => {
      toast("Delivery rejected", "info");
      qc.invalidateQueries({ queryKey: queryKeys.availableDeliveries });
    },
  });

  return (
    <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-4" data-testid="delivery-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-gray-900">{delivery.restaurantName}</p>
        <Badge color={delivery.orderReady ? "green" : "orange"}>
          {delivery.orderReady ? "Order ready" : "Still preparing"}
        </Badge>
      </div>
      <p className="text-sm text-gray-600">📍 Pickup: {delivery.restaurantAddress}</p>
      <p className="text-sm text-gray-600">🏠 Drop-off: {delivery.customerAddress}</p>
      <p className="text-sm text-gray-600">
        {formatDistance(delivery.distanceKm)} · ~{delivery.estimatedDurationMinutes} min ·{" "}
        <span className="font-semibold text-gray-900">{formatCurrency(delivery.payout)}</span>
      </p>
      <div className="flex flex-wrap gap-2 pt-1">
        <Button size="sm" variant="success" loading={acceptMutation.isPending} onClick={() => acceptMutation.mutate()}>
          Accept Delivery
        </Button>
        <Button size="sm" variant="danger" loading={rejectMutation.isPending} onClick={() => rejectMutation.mutate()}>
          Reject Delivery
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            window.open(
              `https://www.google.com/maps/dir/${encodeURIComponent(delivery.restaurantAddress)}/${encodeURIComponent(delivery.customerAddress)}`,
              "_blank"
            )
          }
        >
          View Route
        </Button>
      </div>
    </div>
  );
}

export function AvailableDeliveriesPage() {
  const online = useCourierStore((s) => s.online);
  const { data, isLoading, isError, error, refetch } = useAvailableDeliveries();

  if (!online) {
    return (
      <EmptyState
        icon="😴"
        title="You're offline"
        description="Go online from the dashboard to see available deliveries."
      />
    );
  }
  if (isLoading) return <SkeletonList count={3} />;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!data || data.length === 0) {
    return <EmptyState icon="🛵" title="No deliveries available" description="New deliveries appear here automatically." />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Available deliveries</h1>
      {data.map((d) => (
        <DeliveryCard key={d.id} delivery={d} />
      ))}
    </div>
  );
}

