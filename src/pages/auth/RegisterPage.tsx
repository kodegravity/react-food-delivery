import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "@/api/authApi";
import { useAuthStore } from "@/store/authStore";
import { HOME_BY_ROLE, ROUTES } from "@/routes/paths";
import { Input, Select } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { isApiError } from "@/types/api";

const registerSchema = z
  .object({
    name: z.string().min(2, "Name is required"),
    email: z.string().email("Enter a valid email address"),
    phone: z.string().min(7, "Enter a valid phone number"),
    role: z.enum(["CUSTOMER", "RESTAURANT", "COURIER"]),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const loginStore = useAuthStore((s) => s.login);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "CUSTOMER" },
  });

  const mutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: ({ token, user }) => {
      loginStore(token, user);
      navigate(HOME_BY_ROLE[user.role], { replace: true });
    },
  });

  const onSubmit = ({ confirmPassword: _cp, ...body }: RegisterForm) => {
    void _cp;
    mutation.mutate(body);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <h2 className="text-lg font-semibold text-gray-900">Create account</h2>
      {mutation.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {isApiError(mutation.error) ? mutation.error.message : "Registration failed"}
        </p>
      )}
      <Input label="Full name" error={errors.name?.message} {...register("name")} />
      <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
      <Input label="Phone" type="tel" error={errors.phone?.message} {...register("phone")} />
      <Select label="I am a…" error={errors.role?.message} {...register("role")}>
        <option value="CUSTOMER">Customer</option>
        <option value="RESTAURANT">Restaurant</option>
        <option value="COURIER">Courier</option>
      </Select>
      <Input label="Password" type="password" error={errors.password?.message} {...register("password")} />
      <Input
        label="Confirm password"
        type="password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <Button type="submit" loading={mutation.isPending} className="w-full">
        Create account
      </Button>
      <p className="text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link to={ROUTES.login} className="font-medium text-orange-600 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}

