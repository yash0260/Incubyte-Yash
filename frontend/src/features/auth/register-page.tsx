import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Badge, Button, Card, Input, Toast } from "../../components/ui";
import { ApiError, apiRequest, type AuthResponse } from "../../lib/api";
import { useAuth } from "./auth-context";
import { AuthShell } from "./auth-shell";
const schema = z.object({
  name: z.string().min(1, "Enter your name."),
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must contain at least 8 characters."),
});
type Fields = z.infer<typeof schema>;
export function RegisterPage(): React.ReactElement {
  const form = useForm<Fields>({
    resolver: zodResolver(schema),
    mode: "onBlur",
  });
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const password = form.watch("password", "");
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const submit = async (values: Fields) => {
    try {
      const result = await apiRequest<AuthResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify(values),
      });
      signIn(result.token, result.user);
      navigate("/");
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Unable to register.",
      );
    }
  };
  return (
    <AuthShell>
      <Card>
        <Badge>Seatwise</Badge>
        <h1 className="mt-4 text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-ink/65">
          Book your first event in under a minute.
        </p>
        <form
          className="mt-6 space-y-4"
          onSubmit={form.handleSubmit(submit)}
          noValidate
        >
          <label>
            Name
            <Input
              autoFocus
              aria-invalid={Boolean(form.formState.errors.name)}
              aria-describedby={
                form.formState.errors.name ? "name-error" : undefined
              }
              {...form.register("name")}
            />
          </label>
          {form.formState.errors.name && (
            <p id="name-error" className="text-sm text-red-700">
              {form.formState.errors.name.message}
            </p>
          )}
          <label>
            Email
            <Input
              type="email"
              aria-invalid={Boolean(form.formState.errors.email)}
              aria-describedby={
                form.formState.errors.email ? "email-error" : undefined
              }
              {...form.register("email")}
            />
          </label>
          {form.formState.errors.email && (
            <p id="email-error" className="text-sm text-red-700">
              {form.formState.errors.email.message}
            </p>
          )}
          <div>
            <label htmlFor="register-password">Password</label>
            <div className="relative">
              <Input
                id="register-password"
                type={showPassword ? "text" : "password"}
                aria-invalid={Boolean(form.formState.errors.password)}
                aria-describedby={
                  form.formState.errors.password ? "password-error" : undefined
                }
                {...form.register("password")}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-coral"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          {form.formState.errors.password && (
            <p id="password-error" className="text-sm text-red-700">
              {form.formState.errors.password.message}
            </p>
          )}
          <div className="space-y-2" aria-live="polite">
            <div className="h-1.5 overflow-hidden rounded-full bg-ink/10">
              <div
                className={`h-full rounded-full transition-all ${password.length >= 8 ? "w-full bg-emerald-500" : "w-1/3 bg-coral"}`}
              />
            </div>
            <p
              data-met={password.length >= 8}
              className={
                password.length >= 8
                  ? "text-sm font-semibold text-emerald-700"
                  : "text-sm text-ink/55"
              }
            >
              {password.length >= 8 ? "✓ " : ""}At least 8 characters
            </p>
          </div>
          {error && <Toast>{error}</Toast>}
          <Button
            className="min-h-12 w-full"
            type="submit"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting
              ? "Creating account…"
              : "Create account"}
          </Button>
        </form>
        <p className="mt-4 text-sm">
          Already registered?{" "}
          <Link className="font-bold text-coral" to="/login">
            Sign in
          </Link>
        </p>
      </Card>
    </AuthShell>
  );
}
