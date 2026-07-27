import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { usePreferencesStore } from "@/store/preferencesStore";
import { Input } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";

export function CustomerProfilePage() {
  const user = useAuthStore((s) => s.user);
  const {
    savedAddresses,
    addAddress,
    removeAddress,
    notificationsEmail,
    notificationsPush,
    setNotification,
  } = usePreferencesStore();
  const [newAddress, setNewAddress] = useState("");

  const handleAdd = () => {
    if (newAddress.trim().length < 5) {
      toast("Enter a full address", "error");
      return;
    }
    addAddress(newAddress.trim());
    setNewAddress("");
    toast("Address saved", "success");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Profile</h1>

      <div className="space-y-1 rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="font-semibold text-gray-900">Account</h2>
        <p className="text-sm text-gray-600">{user?.name}</p>
        <p className="text-sm text-gray-500">{user?.email} · {user?.phone}</p>
      </div>

      <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="font-semibold text-gray-900">Saved addresses</h2>
        {savedAddresses.length === 0 && <p className="text-sm text-gray-500">No saved addresses yet.</p>}
        <ul className="space-y-2">
          {savedAddresses.map((a) => (
            <li key={a} className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm">
              <span>{a}</span>
              <button aria-label={`Remove ${a}`} onClick={() => removeAddress(a)} className="text-gray-400 hover:text-red-600">
                🗑️
              </button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              aria-label="New address"
              placeholder="Add a new address…"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
            />
          </div>
          <Button variant="secondary" onClick={handleAdd}>Add</Button>
        </div>
      </div>

      <div className="space-y-1 rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="font-semibold text-gray-900">Payment methods</h2>
        <p className="text-sm text-gray-600">💳 Visa •••• 4242 (default)</p>
        <p className="text-sm text-gray-500">👛 Wallet balance: $12.40</p>
      </div>

      <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="font-semibold text-gray-900">Notifications</h2>
        <label className="flex items-center justify-between text-sm text-gray-700">
          Email notifications
          <input
            type="checkbox"
            checked={notificationsEmail}
            onChange={(e) => setNotification("notificationsEmail", e.target.checked)}
            className="h-4 w-4 accent-orange-600"
          />
        </label>
        <label className="flex items-center justify-between text-sm text-gray-700">
          Push notifications
          <input
            type="checkbox"
            checked={notificationsPush}
            onChange={(e) => setNotification("notificationsPush", e.target.checked)}
            className="h-4 w-4 accent-orange-600"
          />
        </label>
      </div>
    </div>
  );
}

