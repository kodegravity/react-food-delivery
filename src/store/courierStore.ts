import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CourierState {
  online: boolean;
  setOnline: (online: boolean) => void;
}

export const useCourierStore = create<CourierState>()(
  persist(
    (set) => ({
      online: false,
      setOnline: (online) => set({ online }),
    }),
    { name: "fd-courier" }
  )
);

