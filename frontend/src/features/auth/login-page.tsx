import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Badge, Button, Card, Input, Toast } from "../../components/ui";
import { ApiError, apiRequest, type AuthResponse } from "../../lib/api";
import { useAuth } from "./auth-context";
const schema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must contain at least 8 characters."),
});
type LoginFields = z.infer<typeof schema>;
export function LoginPage(): React.ReactElement {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFields>({ resolver: zodResolver(schema) });
  const [error, setError] = useState<string | null>(null);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo =
    (location.state as { from?: { pathname: string } } | null)?.from
      ?.pathname ?? "/";
  const submit = async (values: LoginFields) => {
    setError(null);
    try {
      const result = await apiRequest<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify(values),
      });
      signIn(result.token, result.user);
      navigate(redirectTo, { replace: true });
    } catch (caught: unknown) {
      setError(
        caught instanceof ApiError ? caught.message : "Unable to sign in.",
      );
    }
  };
  return (
    <main className="mx-auto grid min-h-screen max-w-md place-items-center p-6">
      <Card>
        <Badge>Seatwise</Badge>
        <h1 className="mt-4 text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-ink/65">Sign in to manage your plans.</p>
        {(location.state as { sessionExpired?: boolean } | null)
          ?.sessionExpired === true && (
          <Toast>Session expired. Please sign in again.</Toast>
        )}
        <form
          className="mt-6 space-y-4"
          onSubmit={handleSubmit(submit)}
          noValidate
        >
          <label>
            Email
            <Input type="email" {...register("email")} />
          </label>
          {errors.email && (
            <p className="text-sm text-red-700">{errors.email.message}</p>
          )}
          <label>
            Password
            <Input type="password" {...register("password")} />
          </label>
          {errors.password && (
            <p className="text-sm text-red-700">{errors.password.message}</p>
          )}
          {error && <Toast>{error}</Toast>}
          <Button type="submit" disabled={isSubmitting}>
            Sign in
          </Button>
        </form>
        <p className="mt-4 text-sm">
          New here?{" "}
          <Link className="font-bold text-coral" to="/register">
            Create an account
          </Link>
        </p>
      </Card>
    </main>
  );
}
