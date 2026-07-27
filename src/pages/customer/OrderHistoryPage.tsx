import { Link, useNavigate } from "react-router-dom";
import { useMyOrders, useMenu } from "@/hooks/queries";
import { useCartStore } from "@/store/cartStore";
import { StatusBadge, EmptyState, ErrorState, SkeletonList } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";
import { formatCurrency, formatDate } from "@/utils/format";
import { ROUTES } from "@/routes/paths";
import type { Order } from "@/types/order";

function ReorderButton({ order }: { order: Order }) {
  const navigate = useNavigate();
  const menuQ = useMenu(order.restaurantId);
  const { clear, addItem } = useCartStore();

  const reorder = () => {
    if (!menuQ.data) return;
    clear();
    let added = 0;
    for (const line of order.items) {
      const item = menuQ.data.items.find((i) => i.id === line.menuItemId && i.available);
      if (item && addItem(item, order.restaurantName, line.quantity)) added++;
    }
    if (added === 0) {
      toast("None of these items are available anymore", "error");
      return;
    }
    toast(`${added} item(s) added to cart`, "success");
    navigate(ROUTES.customer.cart);
  };

  return (
    <Button variant="secondary" size="sm" onClick={reorder} disabled={menuQ.isLoading}>
      Reorder
    </Button>
  );
}

export function OrderHistoryPage() {
  const { data: orders, isLoading, isError, error, refetch } = useMyOrders();

  if (isLoading) return <SkeletonList count={3} />;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!orders || orders.length === 0) {
    return (
      <EmptyState
        icon="📦"
        title="No orders yet"
        description="Your past orders will appear here."
        action={
          <Link to={ROUTES.customer.restaurants}>
            <Button>Browse restaurants</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Your orders</h1>
      {orders.map((order) => (
        <div key={order.id} className="space-y-2 rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-gray-900">{order.restaurantName}</p>
              <p className="text-sm text-gray-500">{formatDate(order.createdAt)} · {order.items.length} item(s)</p>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-sm text-gray-600">
            {order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
          </p>
          <div className="flex items-center justify-between pt-1">
            <span className="font-semibold text-gray-900">{formatCurrency(order.total)}</span>
            <div className="flex gap-2">
              <ReorderButton order={order} />
              <Link to={ROUTES.customer.order(order.id)}>
                <Button size="sm">View</Button>
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

