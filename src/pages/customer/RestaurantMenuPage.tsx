import { useState } from "react";
import { useParams } from "react-router-dom";
import { useMenu, useRestaurant } from "@/hooks/queries";
import { useCartStore } from "@/store/cartStore";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Modal";
import { Badge, EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import { toast } from "@/components/ui/Toast";
import { formatCurrency } from "@/utils/format";
import type { MenuItem } from "@/types/restaurant";

function MenuItemRow({ item, restaurantName }: { item: MenuItem; restaurantName: string }) {
  const [quantity, setQuantity] = useState(1);
  const [conflict, setConflict] = useState(false);
  const { addItem, replaceWith, restaurantName: cartRestaurant } = useCartStore();

  const handleAdd = () => {
    const ok = addItem(item, restaurantName, quantity);
    if (!ok) {
      setConflict(true);
    } else {
      toast(`${item.name} added to cart`, "success");
      setQuantity(1);
    }
  };

  return (
    <div className={`flex gap-4 rounded-xl border border-gray-200 bg-white p-4 ${!item.available ? "opacity-60" : ""}`}>
      <img src={item.imageUrl} alt={item.name} className="h-24 w-24 shrink-0 rounded-lg object-cover" loading="lazy" />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-semibold text-gray-900">{item.name}</h4>
          {item.vegetarian && <Badge color="green">🌱 Vegetarian</Badge>}
          {!item.available && <Badge color="red">Unavailable</Badge>}
        </div>
        <p className="line-clamp-2 text-sm text-gray-500">{item.description}</p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="font-semibold text-gray-900">{formatCurrency(item.price)}</span>
          {item.available && (
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-lg border border-gray-300">
                <button
                  aria-label={`Decrease quantity of ${item.name}`}
                  className="px-2.5 py-1 text-gray-600 hover:bg-gray-100"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span className="min-w-8 text-center text-sm" aria-live="polite">{quantity}</span>
                <button
                  aria-label={`Increase quantity of ${item.name}`}
                  className="px-2.5 py-1 text-gray-600 hover:bg-gray-100"
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  +
                </button>
              </div>
              <Button size="sm" onClick={handleAdd}>
                Add to cart
              </Button>
            </div>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={conflict}
        title="Start a new cart?"
        message={`Your cart contains items from ${cartRestaurant ?? "another restaurant"}. Adding this item will clear your current cart.`}
        confirmLabel="Clear cart & add"
        destructive
        onConfirm={() => {
          replaceWith(item, restaurantName, quantity);
          setConflict(false);
          toast(`${item.name} added to a new cart`, "success");
        }}
        onCancel={() => setConflict(false)}
      />
    </div>
  );
}

export function RestaurantMenuPage() {
  const { restaurantId = "" } = useParams();
  const restaurantQ = useRestaurant(restaurantId);
  const menuQ = useMenu(restaurantId);

  if (restaurantQ.isLoading || menuQ.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }
  if (restaurantQ.isError) return <ErrorState error={restaurantQ.error} onRetry={() => restaurantQ.refetch()} />;
  if (menuQ.isError) return <ErrorState error={menuQ.error} onRetry={() => menuQ.refetch()} />;
  if (!restaurantQ.data || !menuQ.data) return null;

  const restaurant = restaurantQ.data;
  const { categories, items } = menuQ.data;
  const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <img src={restaurant.imageUrl} alt={restaurant.name} className="h-48 w-full object-cover" />
        <div className="space-y-1 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">{restaurant.name}</h1>
            <Badge color="orange">★ {restaurant.rating.toFixed(1)}</Badge>
            <Badge color={restaurant.isOpen ? "green" : "red"}>{restaurant.isOpen ? "Open" : "Closed"}</Badge>
          </div>
          <p className="text-gray-500">{restaurant.description}</p>
          <p className="text-sm text-gray-600">
            {restaurant.cuisine} · {formatCurrency(restaurant.deliveryFee)} delivery ·{" "}
            {restaurant.deliveryTimeMinutes} min · {restaurant.address}
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="Menu unavailable" description="This restaurant hasn't published its menu yet." />
      ) : (
        sorted.map((cat) => {
          const catItems = items.filter((i) => i.categoryId === cat.id);
          if (catItems.length === 0) return null;
          return (
            <section key={cat.id} aria-labelledby={`cat-${cat.id}`} className="space-y-3">
              <h2 id={`cat-${cat.id}`} className="text-lg font-semibold text-gray-900">
                {cat.name}
              </h2>
              <div className="space-y-3">
                {catItems.map((item) => (
                  <MenuItemRow key={item.id} item={item} restaurantName={restaurant.name} />
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}

