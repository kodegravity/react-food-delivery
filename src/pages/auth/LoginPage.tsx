import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "@/api/authApi";
import { useAuthStore } from "@/store/authStore";
import { HOME_BY_ROLE, ROUTES } from "@/routes/paths";
import { Input } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { isApiError } from "@/types/api";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const loginStore = useAuthStore((s) => s.login);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const mutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ token, user }) => {
      loginStore(token, user);
      navigate(HOME_BY_ROLE[user.role], { replace: true });
    },
  });

  return (
    <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4" noValidate>
      <h2 className="text-lg font-semibold text-gray-900">Sign in</h2>
      {mutation.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {isApiError(mutation.error) ? mutation.error.message : "Login failed"}
        </p>
      )}
      <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <Input
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <Button type="submit" loading={mutation.isPending} className="w-full">
        Sign in
      </Button>
      <p className="text-center text-sm text-gray-500">
        No account?{" "}
        <Link to={ROUTES.register} className="font-medium text-orange-600 hover:underline">
          Register
        </Link>
      </p>
      <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-500">
        <p className="mb-1 font-semibold">Demo accounts (password: password123)</p>
        <p>customer@demo.com · restaurant@demo.com · courier@demo.com</p>
      </div>
    </form>
  );
}

