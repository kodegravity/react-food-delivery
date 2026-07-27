import { useState } from "react";
import { Link } from "react-router-dom";
import { useRestaurants } from "@/hooks/queries";
import { SearchBar } from "@/components/ui/SearchBar";
import { Select } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, SkeletonList, Badge } from "@/components/ui/Feedback";
import { formatCurrency } from "@/utils/format";
import { ROUTES } from "@/routes/paths";
import type { Restaurant, RestaurantListParams } from "@/types/restaurant";

function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  return (
    <Link
      to={ROUTES.customer.restaurant(restaurant.id)}
      className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
      data-testid="restaurant-card"
    >
      <div className="relative">
        <img src={restaurant.imageUrl} alt={restaurant.name} className="h-40 w-full object-cover" loading="lazy" />
        {!restaurant.isOpen && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/50 font-semibold text-white">
            Closed
          </span>
        )}
      </div>
      <div className="space-y-1 p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 group-hover:text-orange-600">{restaurant.name}</h3>
          <Badge color="orange">★ {restaurant.rating.toFixed(1)}</Badge>
        </div>
        <p className="text-sm text-gray-500">{restaurant.cuisine} · {restaurant.reviewCount} reviews</p>
        <p className="text-sm text-gray-600">
          {formatCurrency(restaurant.deliveryFee)} delivery · {restaurant.deliveryTimeMinutes} min · min{" "}
          {formatCurrency(restaurant.minOrder)}
        </p>
      </div>
    </Link>
  );
}

export function RestaurantListPage() {
  const [params, setParams] = useState<RestaurantListParams>({ page: 1, pageSize: 6 });
  const { data, isLoading, isError, error, refetch, isFetching } = useRestaurants(params);

  const update = (patch: Partial<RestaurantListParams>) =>
    setParams((p) => ({ ...p, ...patch, page: patch.page ?? 1 }));

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Restaurants</h1>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <SearchBar
            value={params.search ?? ""}
            onChange={(search) => update({ search: search || undefined })}
            placeholder="Search by name or cuisine…"
          />
        </div>
        <Select
          aria-label="Minimum rating"
          value={params.minRating ?? ""}
          onChange={(e) => update({ minRating: e.target.value ? Number(e.target.value) : undefined })}
        >
          <option value="">Any rating</option>
          <option value="4">4.0+</option>
          <option value="4.5">4.5+</option>
        </Select>
        <Select
          aria-label="Maximum delivery fee"
          value={params.maxDeliveryFee ?? ""}
          onChange={(e) => update({ maxDeliveryFee: e.target.value ? Number(e.target.value) : undefined })}
        >
          <option value="">Any fee</option>
          <option value="2">Under $2</option>
          <option value="3">Under $3</option>
        </Select>
        <Select
          aria-label="Sort by"
          value={params.sortBy ?? ""}
          onChange={(e) => update({ sortBy: (e.target.value || undefined) as RestaurantListParams["sortBy"] })}
        >
          <option value="">Sort: default</option>
          <option value="rating">Highest rating</option>
          <option value="deliveryFee">Lowest fee</option>
          <option value="deliveryTime">Fastest delivery</option>
          <option value="name">Name A–Z</option>
        </Select>
      </div>

      {isLoading ? (
        <SkeletonList />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState title="No restaurants found" description="Try adjusting your search or filters." />
      ) : (
        <>
          <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 ${isFetching ? "opacity-60" : ""}`}>
            {data.items.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} />
            ))}
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={data.page <= 1}
              onClick={() => update({ page: data.page - 1 })}
            >
              Previous
            </Button>
            <span className="text-sm text-gray-500">
              Page {data.page} of {data.totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={data.page >= data.totalPages}
              onClick={() => update({ page: data.page + 1 })}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

