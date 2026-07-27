import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDelivery, useUpdateDeliveryStatus } from "@/hooks/queries";
import { useCourierLocation } from "@/hooks/useCourierLocation";
import { Badge, ErrorState, SkeletonList } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/FormFields";
import { toast } from "@/components/ui/Toast";
import { formatCurrency, formatDistance } from "@/utils/format";
import { DELIVERY_ACTION_LABELS, DELIVERY_FLOW, nextDeliveryStatus } from "@/utils/statusTransitions";
import { ROUTES } from "@/routes/paths";
import { isApiError } from "@/types/api";
import type { DeliveryStatus } from "@/types/delivery";

export function ActiveDeliveryPage() {
  const { deliveryId = "" } = useParams();
  const navigate = useNavigate();
  const [issueOpen, setIssueOpen] = useState(false);
  const [issueText, setIssueText] = useState("");
  const { data: delivery, isLoading, isError, error, refetch } = useDelivery(deliveryId);
  const mutation = useUpdateDeliveryStatus(deliveryId);

  const isActive =
    delivery && delivery.status !== "AVAILABLE" && delivery.status !== "DELIVERED";
  const location = useCourierLocation(isActive ? deliveryId : null);

  if (isLoading) return <SkeletonList count={2} />;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!delivery) return null;

  const status = delivery.status as DeliveryStatus;
  const next = delivery.status === "AVAILABLE" ? null : nextDeliveryStatus(status);

  const advance = () => {
    if (!next) return;
    mutation.mutate(next, {
      onSuccess: (d) => {
        if (d.status === "DELIVERED") {
          toast("Delivery completed! 🎉", "success");
          location.stop();
          navigate(ROUTES.courier.history);
        } else {
          toast(`Status: ${d.status.replaceAll("_", " ")}`, "success");
        }
      },
      onError: (e) => toast(isApiError(e) ? e.message : "Update failed", "error"),
    });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-gray-900">Delivery {delivery.id}</h1>
        <Badge color="orange">{delivery.status.replaceAll("_", " ")}</Badge>
      </div>

      {/* Progress */}
      <ol className="flex flex-wrap items-center gap-1 text-xs" aria-label="Delivery progress">
        {DELIVERY_FLOW.map((s, i) => {
          const currentIdx = DELIVERY_FLOW.indexOf(status);
          const done = currentIdx >= i;
          return (
            <li key={s} className="flex items-center gap-1">
              <span className={`rounded-full px-2 py-1 ${done ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-400"}`}>
                {s.replaceAll("_", " ")}
              </span>
              {i < DELIVERY_FLOW.length - 1 && <span className="text-gray-300">→</span>}
            </li>
          );
        })}
      </ol>

      <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-4 text-sm">
        <p className="font-semibold text-gray-900">📍 Pickup — {delivery.restaurantName}</p>
        <p className="text-gray-600">{delivery.restaurantAddress}</p>
        <hr className="border-gray-100" />
        <p className="font-semibold text-gray-900">🏠 Drop-off — {delivery.customerName}</p>
        <p className="text-gray-600">{delivery.customerAddress}</p>
        <hr className="border-gray-100" />
        <p className="text-gray-600">
          {formatDistance(delivery.distanceKm)} · ~{delivery.estimatedDurationMinutes} min · Payout{" "}
          <span className="font-semibold text-gray-900">{formatCurrency(delivery.payout)}</span>
        </p>
      </div>

      {/* Location tracking */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 text-sm">
        <h2 className="mb-1 font-semibold text-gray-900">📡 Location sharing</h2>
        {location.error ? (
          <p className="text-red-600">{location.error}</p>
        ) : location.tracking ? (
          <p className="text-green-700">
            Sharing live location{" "}
            {location.latitude !== null && (
              <span className="text-gray-500">
                ({location.latitude.toFixed(4)}, {location.longitude?.toFixed(4)})
              </span>
            )}
          </p>
        ) : (
          <p className="text-gray-500">Location sharing inactive.</p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {next && (
          <Button variant="success" size="lg" loading={mutation.isPending} onClick={advance}>
            {DELIVERY_ACTION_LABELS[next]}
          </Button>
        )}
        {isActive && (
          <Button variant="secondary" size="lg" onClick={() => setIssueOpen(true)}>
            Report Issue
          </Button>
        )}
      </div>

      <Modal open={issueOpen} title="Report an issue" onClose={() => setIssueOpen(false)}>
        <div className="space-y-4">
          <Textarea
            label="Describe the issue"
            rows={3}
            value={issueText}
            onChange={(e) => setIssueText(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIssueOpen(false)}>Cancel</Button>
            <Button
              disabled={issueText.trim().length < 5}
              onClick={() => {
                toast("Issue reported to support", "info");
                setIssueOpen(false);
                setIssueText("");
              }}
            >
              Submit
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

