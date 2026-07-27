import { Link, useNavigate } from "react-router-dom";
import { useCartStore, selectCartSubtotal } from "@/store/cartStore";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";
import { formatCurrency } from "@/utils/format";
import { ROUTES } from "@/routes/paths";

export function CartPage() {
  const { items, restaurantName, increase, decrease, removeItem, clear } = useCartStore();
  const navigate = useNavigate();
  const subtotal = selectCartSubtotal(items);

  if (items.length === 0) {
    return (
      <EmptyState
        icon="🛒"
        title="Your cart is empty"
        description="Browse restaurants and add something tasty."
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Cart</h1>
        <Button variant="ghost" size="sm" onClick={clear}>
          Clear cart
        </Button>
      </div>
      <p className="text-sm text-gray-500">Ordering from <span className="font-medium">{restaurantName}</span></p>

      <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
        {items.map((item) => (
          <li key={item.menuItemId} className="flex items-center gap-3 p-4" data-testid="cart-item">
            <img src={item.imageUrl} alt="" className="h-14 w-14 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-gray-900">{item.name}</p>
              <p className="text-sm text-gray-500">{formatCurrency(item.price)}</p>
            </div>
            <div className="flex items-center rounded-lg border border-gray-300">
              <button
                aria-label={`Decrease ${item.name}`}
                onClick={() => decrease(item.menuItemId)}
                className="px-2.5 py-1 text-gray-600 hover:bg-gray-100"
              >
                −
              </button>
              <span className="min-w-8 text-center text-sm">{item.quantity}</span>
              <button
                aria-label={`Increase ${item.name}`}
                onClick={() => increase(item.menuItemId)}
                className="px-2.5 py-1 text-gray-600 hover:bg-gray-100"
              >
                +
              </button>
            </div>
            <span className="w-16 text-right font-medium text-gray-900">
              {formatCurrency(item.price * item.quantity)}
            </span>
            <button
              aria-label={`Remove ${item.name}`}
              onClick={() => removeItem(item.menuItemId)}
              className="text-gray-400 hover:text-red-600"
            >
              🗑️
            </button>
          </li>
        ))}
      </ul>

      <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <p className="text-xs text-gray-400">Delivery fee, tip and discounts are applied at checkout.</p>
        <Button className="w-full" size="lg" onClick={() => navigate(ROUTES.customer.checkout)}>
          Go to checkout
        </Button>
      </div>
    </div>
  );
}

