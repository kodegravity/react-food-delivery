import { Link } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { HOME_BY_ROLE, ROUTES } from "@/routes/paths";
import { Button } from "@/components/ui/Button";

function CenteredMessage({ code, title, message }: { code: string; title: string; message: string }) {
  const user = useAuthStore((s) => s.user);
  const home = user ? HOME_BY_ROLE[user.role] : ROUTES.login;
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 p-4 text-center">
      <p className="text-6xl font-black text-orange-600">{code}</p>
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="max-w-sm text-gray-500">{message}</p>
      <Link to={home}>
        <Button>Go home</Button>
      </Link>
    </div>
  );
}

export function UnauthorizedPage() {
  return (
    <CenteredMessage
      code="403"
      title="Access denied"
      message="You don't have permission to view this page with your current role."
    />
  );
}

export function NotFoundPage() {
  return (
    <CenteredMessage
      code="404"
      title="Page not found"
      message="The page you're looking for doesn't exist or has been moved."
    />
  );
}

