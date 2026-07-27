import { create } from "zustand";
import { persist } from "zustand/middleware";

interface PreferencesState {
  notificationsEmail: boolean;
  notificationsPush: boolean;
  savedAddresses: string[];
  setNotification: (key: "notificationsEmail" | "notificationsPush", value: boolean) => void;
  addAddress: (address: string) => void;
  removeAddress: (address: string) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      notificationsEmail: true,
      notificationsPush: true,
      savedAddresses: [],
      setNotification: (key, value) => set({ [key]: value }),
      addAddress: (address) =>
        set((s) => ({ savedAddresses: [...new Set([...s.savedAddresses, address])] })),
      removeAddress: (address) =>
        set((s) => ({ savedAddresses: s.savedAddresses.filter((a) => a !== address) })),
    }),
    { name: "fd-preferences" }
  )
);

