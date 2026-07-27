import { useRef } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Navigate, useNavigate } from "react-router-dom";
import { ordersApi } from "@/api/ordersApi";
import { useCartStore, selectCartSubtotal } from "@/store/cartStore";
import { useRestaurant } from "@/hooks/queries";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";
import { formatCurrency } from "@/utils/format";
import { ROUTES } from "@/routes/paths";
import { isApiError } from "@/types/api";
import type { CreateOrderRequest } from "@/types/order";

const checkoutSchema = z.object({
  deliveryAddress: z.string().min(5, "Enter a full delivery address"),
  phone: z.string().min(7, "Enter a valid phone number"),
  deliveryInstructions: z.string().max(300).optional(),
  paymentMethod: z.enum(["CARD", "CASH", "WALLET"]),
  promoCode: z.string().optional(),
  tip: z.coerce.number().min(0, "Tip cannot be negative").max(100, "Tip is too large"),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
  const navigate = useNavigate();
  const placedRef = useRef(false);
  const { items, restaurantId, clear } = useCartStore();
  const restaurantQ = useRestaurant(restaurantId ?? "");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { paymentMethod: "CARD", tip: 0 },
  });

  const mutation = useMutation({
    mutationFn: (body: CreateOrderRequest) => ordersApi.create(body),
    onSuccess: (order) => {
      placedRef.current = true;
      toast("Order placed successfully!", "success");
      navigate(ROUTES.customer.order(order.id), { replace: true });
      clear();
    },
  });

  if (placedRef.current) return null; // navigation to tracking is in flight
  if (items.length === 0 || !restaurantId) {
    return <Navigate to={ROUTES.customer.cart} replace />;
  }

  const subtotal = selectCartSubtotal(items);
  const deliveryFee = restaurantQ.data?.deliveryFee ?? 0;
  const tip = Number(watch("tip") || 0);
  const promo = watch("promoCode");
  const discount = promo === "WELCOME10" ? Math.round(subtotal * 10) / 100 : 0;
  const total = subtotal + deliveryFee + tip - discount;

  const onSubmit = (data: CheckoutForm) => {
    mutation.mutate({
      restaurantId,
      items: items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
      ...data,
    });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
      {mutation.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {isApiError(mutation.error) ? mutation.error.message : "Could not place your order"}
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="font-semibold text-gray-900">Delivery details</h2>
          <Input label="Delivery address" error={errors.deliveryAddress?.message} {...register("deliveryAddress")} />
          <Input label="Phone" type="tel" error={errors.phone?.message} {...register("phone")} />
          <Textarea
            label="Delivery instructions (optional)"
            rows={2}
            error={errors.deliveryInstructions?.message}
            {...register("deliveryInstructions")}
          />
        </div>

        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="font-semibold text-gray-900">Payment</h2>
          <Select label="Payment method" error={errors.paymentMethod?.message} {...register("paymentMethod")}>
            <option value="CARD">Credit / debit card</option>
            <option value="CASH">Cash on delivery</option>
            <option value="WALLET">Wallet</option>
          </Select>
          <Input label="Promo code (try WELCOME10)" error={errors.promoCode?.message} {...register("promoCode")} />
          <Input label="Tip" type="number" step="0.5" min="0" error={errors.tip?.message} {...register("tip")} />
        </div>

        <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-4 text-sm">
          <h2 className="font-semibold text-gray-900">Order summary</h2>
          {items.map((i) => (
            <div key={i.menuItemId} className="flex justify-between text-gray-600">
              <span>{i.quantity} × {i.name}</span>
              <span>{formatCurrency(i.price * i.quantity)}</span>
            </div>
          ))}
          <hr className="border-gray-100" />
          <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
          <div className="flex justify-between text-gray-600"><span>Delivery fee</span><span>{formatCurrency(deliveryFee)}</span></div>
          <div className="flex justify-between text-gray-600"><span>Tip</span><span>{formatCurrency(tip)}</span></div>
          {discount > 0 && (
            <div className="flex justify-between text-green-600"><span>Promo discount</span><span>−{formatCurrency(discount)}</span></div>
          )}
          <div className="flex justify-between text-base font-semibold text-gray-900">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" loading={mutation.isPending}>
          Place order · {formatCurrency(total)}
        </Button>
      </form>
    </div>
  );
}

