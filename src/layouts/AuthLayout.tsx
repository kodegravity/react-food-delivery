import { Outlet } from "react-router-dom";
import { ToastContainer } from "@/components/ui/Toast";

export function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-orange-50 to-amber-100 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-6 text-center">
          <span className="text-3xl">🍔</span>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">FoodDash</h1>
          <p className="text-sm text-gray-500">Food delivery for everyone</p>
        </div>
        <Outlet />
      </div>
      <ToastContainer />
    </div>
  );
}

