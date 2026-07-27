import type { OrderTimelineEvent } from "@/types/order";
import { ORDER_STATUS_LABELS } from "@/utils/statusTransitions";
import { formatDate } from "@/utils/format";

export function OrderTimeline({ events }: { events: OrderTimelineEvent[] }) {
  return (
    <ol className="relative ml-3 space-y-6 border-l-2 border-gray-200 pl-6">
      {events.map((e, i) => {
        const isLast = i === events.length - 1;
        return (
          <li key={`${e.status}-${e.timestamp}`} className="relative">
            <span
              aria-hidden
              className={`absolute -left-[31px] top-0.5 h-3.5 w-3.5 rounded-full border-2 ${
                isLast ? "border-orange-600 bg-orange-600" : "border-green-500 bg-green-500"
              }`}
            />
            <p className={`text-sm font-medium ${isLast ? "text-orange-700" : "text-gray-900"}`}>
              {ORDER_STATUS_LABELS[e.status]}
            </p>
            <p className="text-xs text-gray-500">{formatDate(e.timestamp)}</p>
          </li>
        );
      })}
    </ol>
  );
}

