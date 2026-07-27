import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { restaurantsApi } from "@/api/restaurantsApi";
import { queryKeys } from "@/hooks/queries";
import { Input, Textarea } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { ErrorState, SkeletonList } from "@/components/ui/Feedback";
import { toast } from "@/components/ui/Toast";
import { formatCurrency } from "@/utils/format";
import { isApiError } from "@/types/api";
import type { RestaurantSettings } from "@/types/restaurant";

const settingsSchema = z.object({
  name: z.string().min(2, "Name is required"),
  description: z.string().min(5, "Description is required"),
  cuisine: z.string().min(2, "Cuisine is required"),
  address: z.string().min(5, "Address is required"),
  deliveryFee: z.coerce.number().min(0, "Fee cannot be negative"),
  minOrder: z.coerce.number().min(0, "Minimum order cannot be negative"),
  deliveryRadiusKm: z.coerce.number().positive("Radius must be positive"),
  isOpen: z.boolean(),
});

type SettingsForm = z.infer<typeof settingsSchema>;

export function RestaurantSettingsPage() {
  const qc = useQueryClient();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.restaurantSettings,
    queryFn: restaurantsApi.getSettings,
  });

  const mutation = useMutation({
    mutationFn: (body: RestaurantSettings) => restaurantsApi.updateSettings(body),
    onSuccess: () => {
      toast("Settings saved", "success");
      qc.invalidateQueries({ queryKey: queryKeys.restaurantSettings });
    },
    onError: (e) => toast(isApiError(e) ? e.message : "Save failed", "error"),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    values: data
      ? {
          name: data.name,
          description: data.description,
          cuisine: data.cuisine,
          address: data.address,
          deliveryFee: data.deliveryFee,
          minOrder: data.minOrder,
          deliveryRadiusKm: data.deliveryRadiusKm,
          isOpen: data.isOpen,
        }
      : undefined,
  });

  if (isLoading) return <SkeletonList count={2} />;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!data) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
      <form
        onSubmit={handleSubmit((form) => mutation.mutate({ ...data, ...form }))}
        className="space-y-4"
        noValidate
      >
        <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="font-semibold text-gray-900">Restaurant information</h2>
          <Input label="Name" error={errors.name?.message} {...register("name")} />
          <Textarea label="Description" rows={2} error={errors.description?.message} {...register("description")} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Cuisine" error={errors.cuisine?.message} {...register("cuisine")} />
            <Input label="Address" error={errors.address?.message} {...register("address")} />
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="font-semibold text-gray-900">Delivery</h2>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Delivery fee" type="number" step="0.1" error={errors.deliveryFee?.message} {...register("deliveryFee")} />
            <Input label="Min order" type="number" step="0.5" error={errors.minOrder?.message} {...register("minOrder")} />
            <Input label="Radius (km)" type="number" step="0.5" error={errors.deliveryRadiusKm?.message} {...register("deliveryRadiusKm")} />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" className="h-4 w-4 accent-orange-600" {...register("isOpen")} />
            Currently accepting orders
          </label>
        </div>

        <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="font-semibold text-gray-900">Opening hours</h2>
          {data.openingHours.map((h) => (
            <p key={h.day} className="text-sm text-gray-600">
              <span className="inline-block w-24 font-medium">{h.day}</span> {h.open} – {h.close}
            </p>
          ))}
        </div>

        <Button type="submit" loading={mutation.isPending}>Save settings</Button>
      </form>
    </div>
  );
}

export function RestaurantAnalyticsPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.restaurantAnalytics,
    queryFn: restaurantsApi.getAnalytics,
  });

  if (isLoading) return <SkeletonList count={3} />;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!data) return null;

  const totalRevenue = data.revenueByDay.reduce((s, d) => s + d.revenue, 0);
  const totalOrders = data.revenueByDay.reduce((s, d) => s + d.orders, 0);
  const maxRevenue = Math.max(...data.revenueByDay.map((d) => d.revenue));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">💵 Revenue (7d)</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">📦 Orders (7d)</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{totalOrders}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">❌ Cancellation rate</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{(data.cancellationRate * 100).toFixed(1)}%</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">⏱️ Avg prep time</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{data.averagePreparationMinutes} min</p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="mb-3 font-semibold text-gray-900">Order volume & revenue</h2>
        <div className="flex h-48 items-end gap-2" role="img" aria-label="Revenue and order volume chart">
          {data.revenueByDay.map((d) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[10px] text-gray-500">{d.orders} ord</span>
              <div
                className="w-full rounded-t bg-orange-500"
                style={{ height: `${(d.revenue / maxRevenue) * 100}%` }}
                title={`${formatCurrency(d.revenue)}`}
              />
              <span className="text-[10px] text-gray-400">
                {new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="mb-3 font-semibold text-gray-900">Popular items</h2>
        <ul className="space-y-2">
          {data.popularItems.map((item, i) => (
            <li key={item.itemId} className="flex items-center justify-between text-sm">
              <span className="text-gray-700">{i + 1}. {item.name}</span>
              <span className="text-gray-500">{item.count} sold · {formatCurrency(item.revenue)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

