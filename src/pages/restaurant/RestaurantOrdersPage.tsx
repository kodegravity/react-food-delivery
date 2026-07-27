import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useRestaurantOrders, useUpdateOrderStatus, useOrder } from "@/hooks/queries";
import { StatusBadge, EmptyState, ErrorState, SkeletonList } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/FormFields";
import { OrderTimeline } from "@/components/ui/OrderTimeline";
import { toast } from "@/components/ui/Toast";
import { formatCurrency, formatDate } from "@/utils/format";
import { RESTAURANT_TRANSITIONS } from "@/utils/statusTransitions";
import { ROUTES } from "@/routes/paths";
import { isApiError } from "@/types/api";
import type { Order, OrderStatus } from "@/types/order";

const ACTION_LABELS: Partial<Record<OrderStatus, string>> = {
  RESTAURANT_ACCEPTED: "Accept",
  PREPARING: "Start Preparing",
  READY_FOR_PICKUP: "Mark Ready for Pickup",
};

export function OrderActions({ order }: { order: Order }) {
  const mutation = useUpdateOrderStatus();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");
  const nextStatuses = RESTAURANT_TRANSITIONS[order.status] ?? [];

  const update = (status: OrderStatus, rejectionReason?: string) =>
    mutation.mutate(
      { orderId: order.id, status, rejectionReason },
      {
        onSuccess: () => {
          toast(`Order ${order.id} updated`, "success");
          setRejectOpen(false);
          setReason("");
        },
        onError: (e) => toast(isApiError(e) ? e.message : "Update failed", "error"),
      }
    );

  return (
    <div className="flex flex-wrap gap-2">
      {nextStatuses
        .filter((s) => s !== "CANCELLED")
        .map((status) => (
          <Button key={status} size="sm" variant="success" loading={mutation.isPending} onClick={() => update(status)}>
            {ACTION_LABELS[status] ?? status}
          </Button>
        ))}
      {order.status === "PLACED" && (
        <Button size="sm" variant="danger" onClick={() => setRejectOpen(true)}>
          Reject
        </Button>
      )}
      <Modal open={rejectOpen} title="Reject order" onClose={() => setRejectOpen(false)}>
        <div className="space-y-4">
          <Textarea
            label="Rejection reason (required)"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={rejectOpen && reason.trim().length === 0 ? undefined : undefined}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRejectOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={mutation.isPending}
              disabled={reason.trim().length < 3}
              onClick={() => update("CANCELLED", reason.trim())}
            >
              Reject order
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

const GROUPS: { title: string; statuses: OrderStatus[] }[] = [
  { title: "🆕 New", statuses: ["PLACED"] },
  { title: "🔥 In progress", statuses: ["RESTAURANT_ACCEPTED", "PREPARING"] },
  { title: "📦 Ready / handed off", statuses: ["READY_FOR_PICKUP", "COURIER_ASSIGNED", "PICKED_UP", "OUT_FOR_DELIVERY"] },
  { title: "✅ Finished", statuses: ["DELIVERED", "CANCELLED"] },
];

export function RestaurantOrdersPage() {
  const { data: orders, isLoading, isError, error, refetch } = useRestaurantOrders();

  if (isLoading) return <SkeletonList count={4} />;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!orders || orders.length === 0) {
    return <EmptyState icon="📦" title="No orders yet" description="New orders will appear here automatically." />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
      {GROUPS.map((group) => {
        const groupOrders = orders.filter((o) => group.statuses.includes(o.status));
        if (groupOrders.length === 0) return null;
        return (
          <section key={group.title} className="space-y-3">
            <h2 className="font-semibold text-gray-900">{group.title} ({groupOrders.length})</h2>
            {groupOrders.map((order) => (
              <div key={order.id} className="space-y-2 rounded-xl border border-gray-200 bg-white p-4" data-testid="restaurant-order">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link to={ROUTES.restaurant.order(order.id)} className="font-semibold text-gray-900 hover:text-orange-600">
                      {order.id} · {order.customerName}
                    </Link>
                    <p className="text-sm text-gray-500">{formatDate(order.createdAt)} · {formatCurrency(order.total)}</p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <p className="text-sm text-gray-600">{order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</p>
                <div className="flex items-center justify-between gap-2">
                  <OrderActions order={order} />
                  <Link to={ROUTES.restaurant.order(order.id)} className="text-sm font-medium text-orange-600 hover:underline">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}

export function RestaurantOrderDetailPage() {
  const { orderId = "" } = useParams();
  const { data: order, isLoading, isError, error, refetch } = useOrder(orderId);

  if (isLoading) return <SkeletonList count={2} />;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!order) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-gray-900">Order {order.id}</h1>
        <StatusBadge status={order.status} />
      </div>
      <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-4 text-sm">
        <p className="font-semibold text-gray-900">{order.customerName} · {order.phone}</p>
        <p className="text-gray-600">Deliver to: {order.deliveryAddress}</p>
        {order.deliveryInstructions && <p className="text-gray-500">📝 {order.deliveryInstructions}</p>}
        {order.rejectionReason && <p className="text-red-600">Rejected: {order.rejectionReason}</p>}
        <hr className="border-gray-100" />
        {order.items.map((i) => (
          <div key={i.menuItemId} className="flex justify-between text-gray-600">
            <span>{i.quantity} × {i.name}</span>
            <span>{formatCurrency(i.unitPrice * i.quantity)}</span>
          </div>
        ))}
        <div className="flex justify-between font-semibold text-gray-900">
          <span>Total</span>
          <span>{formatCurrency(order.total)}</span>
        </div>
      </div>
      <OrderActions order={order} />
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="mb-4 font-semibold text-gray-900">Timeline</h2>
        <OrderTimeline events={order.timeline} />
      </div>
    </div>
  );
}

