import { useCallback, useEffect, useRef, useState } from "react";
import { deliveriesApi } from "@/api/deliveriesApi";

interface GeoState {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
  tracking: boolean;
}

/**
 * Tracks the courier's location with the browser Geolocation API and sends
 * throttled updates to the backend while a delivery is active.
 */
export function useCourierLocation(deliveryId: string | null, intervalMs = 10_000) {
  const [state, setState] = useState<GeoState>({
    latitude: null,
    longitude: null,
    error: null,
    tracking: false,
  });
  const lastSentRef = useRef(0);
  const watchIdRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setState((s) => ({ ...s, tracking: false }));
  }, []);

  useEffect(() => {
    if (!deliveryId) {
      stop();
      return;
    }
    if (!("geolocation" in navigator)) {
      setState((s) => ({ ...s, error: "Geolocation is not supported by this browser." }));
      return;
    }

    setState((s) => ({ ...s, tracking: true, error: null }));
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setState((s) => ({ ...s, latitude, longitude, error: null }));
        const now = Date.now();
        if (now - lastSentRef.current >= intervalMs) {
          lastSentRef.current = now;
          deliveriesApi.sendLocation(deliveryId, { latitude, longitude }).catch(() => {
            /* location updates are best-effort */
          });
        }
      },
      (err) => {
        const message =
          err.code === err.PERMISSION_DENIED
            ? "Location permission denied. Enable it to share your position."
            : "Unable to determine your location.";
        setState((s) => ({ ...s, error: message, tracking: false }));
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );

    return stop;
  }, [deliveryId, intervalMs, stop]);

  return { ...state, stop };
}

