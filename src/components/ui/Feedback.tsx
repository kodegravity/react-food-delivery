import type { ReactNode } from "react";
import type { OrderStatus } from "@/types/order";
import { ORDER_STATUS_LABELS } from "@/utils/statusTransitions";
import { Button } from "./Button";
import { isApiError } from "@/types/api";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-lg bg-gray-200 ${className}`} />;
}

export function CardSkeleton() {
  return (
    <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-4 w-1/3" />
    </div>
  );
}

export function SkeletonList({ count = 6 }: { count?: number }) {
  return (
    <div data-testid="skeleton-list" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  const message = isApiError(error)
    ? error.message
    : error instanceof Error
      ? error.message
      : "Something went wrong.";
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-8 text-center">
      <span className="text-3xl" aria-hidden>⚠️</span>
      <p className="font-medium text-red-800">{message}</p>
      {isApiError(error) && error.correlationId && (
        <p className="text-xs text-red-500">Ref: {error.correlationId}</p>
      )}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: string;
}

export function EmptyState({ title, description, action, icon = "🍽️" }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-gray-300 p-10 text-center">
      <span className="text-4xl" aria-hidden>{icon}</span>
      <h3 className="font-semibold text-gray-900">{title}</h3>
      {description && <p className="text-sm text-gray-500">{description}</p>}
      {action}
    </div>
  );
}

const statusColors: Record<OrderStatus, string> = {
  PLACED: "bg-blue-100 text-blue-800",
  RESTAURANT_ACCEPTED: "bg-indigo-100 text-indigo-800",
  PREPARING: "bg-yellow-100 text-yellow-800",
  READY_FOR_PICKUP: "bg-amber-100 text-amber-800",
  COURIER_ASSIGNED: "bg-purple-100 text-purple-800",
  PICKED_UP: "bg-cyan-100 text-cyan-800",
  OUT_FOR_DELIVERY: "bg-sky-100 text-sky-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[status]}`}>
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}

export function Badge({ children, color = "gray" }: { children: ReactNode; color?: "gray" | "green" | "red" | "orange" }) {
  const colors = {
    gray: "bg-gray-100 text-gray-700",
    green: "bg-green-100 text-green-800",
    red: "bg-red-100 text-red-800",
    orange: "bg-orange-100 text-orange-800",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[color]}`}>
      {children}
    </span>
  );
}

