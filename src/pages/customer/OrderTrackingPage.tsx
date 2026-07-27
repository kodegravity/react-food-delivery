import { useState } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useOrder, queryKeys } from "@/hooks/queries";
import { ordersApi } from "@/api/ordersApi";
import { OrderTimeline } from "@/components/ui/OrderTimeline";
import { StatusBadge, ErrorState, Skeleton } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Modal";
import { toast } from "@/components/ui/Toast";
import { formatCurrency, formatDate } from "@/utils/format";
import { isApiError } from "@/types/api";

export function OrderTrackingPage() {
  const { orderId = "" } = useParams();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const qc = useQueryClient();
  const { data: order, isLoading, isError, error, refetch } = useOrder(orderId, true);

  const cancelMutation = useMutation({
    mutationFn: () => ordersApi.cancel(orderId),
    onSuccess: () => {
      toast("Order cancelled", "info");
      qc.invalidateQueries({ queryKey: queryKeys.order(orderId) });
      setConfirmCancel(false);
    },
    onError: (e) => {
      toast(isApiError(e) ? e.message : "Could not cancel the order", "error");
      setConfirmCancel(false);
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!order) return null;

  const canCancel = order.status === "PLACED";
  const active = order.status !== "DELIVERED" && order.status !== "CANCELLED";

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-gray-900">Order {order.id}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="text-sm text-gray-500">
        From <span className="font-medium">{order.restaurantName}</span> · placed {formatDate(order.createdAt)}
      </p>
      {active && order.estimatedDeliveryTime && (
        <div className="rounded-xl bg-orange-50 p-4 text-sm text-orange-800">
          Estimated delivery: <span className="font-semibold">{formatDate(order.estimatedDeliveryTime)}</span>
          <span className="ml-2 text-xs text-orange-500">(refreshes every 10s)</span>
        </div>
      )}

      {order.courier && (
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
          <span className="text-2xl" aria-hidden>🛵</span>
          <div>
            <p className="font-medium text-gray-900">{order.courier.name} · ★ {order.courier.rating}</p>
            <p className="text-sm text-gray-500">{order.courier.vehicle} · {order.courier.phone}</p>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="mb-4 font-semibold text-gray-900">Progress</h2>
        <OrderTimeline events={order.timeline} />
      </div>

      <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-4 text-sm">
        <h2 className="font-semibold text-gray-900">Items</h2>
        {order.items.map((i) => (
          <div key={i.menuItemId} className="flex justify-between text-gray-600">
            <span>{i.quantity} × {i.name}</span>
            <span>{formatCurrency(i.unitPrice * i.quantity)}</span>
          </div>
        ))}
        <hr className="border-gray-100" />
        <div className="flex justify-between text-gray-600"><span>Delivery fee</span><span>{formatCurrency(order.deliveryFee)}</span></div>
        <div className="flex justify-between text-gray-600"><span>Tip</span><span>{formatCurrency(order.tip)}</span></div>
        {order.discount > 0 && (
          <div className="flex justify-between text-green-600"><span>Discount</span><span>−{formatCurrency(order.discount)}</span></div>
        )}
        <div className="flex justify-between font-semibold text-gray-900"><span>Total</span><span>{formatCurrency(order.total)}</span></div>
        <p className="pt-1 text-gray-500">Deliver to: {order.deliveryAddress}</p>
      </div>

      {canCancel && (
        <Button variant="danger" onClick={() => setConfirmCancel(true)}>
          Cancel order
        </Button>
      )}
      <ConfirmDialog
        open={confirmCancel}
        title="Cancel this order?"
        message="This cannot be undone. The restaurant will be notified."
        confirmLabel="Cancel order"
        destructive
        loading={cancelMutation.isPending}
        onConfirm={() => cancelMutation.mutate()}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  );
}

