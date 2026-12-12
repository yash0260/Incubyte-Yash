import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Badge, Button, Card, Input, Toast } from "../../components/ui";
import { ApiError, apiRequest, type AuthResponse } from "../../lib/api";
import { useAuth } from "./auth-context";
const schema = z.object({
  name: z.string().min(1, "Enter your name."),
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must contain at least 8 characters."),
});
type Fields = z.infer<typeof schema>;
export function RegisterPage(): React.ReactElement {
  const form = useForm<Fields>({ resolver: zodResolver(schema) });
  const [error, setError] = useState<string | null>(null);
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
    <main className="mx-auto grid min-h-screen max-w-md place-items-center p-6">
      <Card>
        <Badge>Seatwise</Badge>
        <h1 className="mt-4 text-3xl font-bold">Make plans happen</h1>
        <form
          className="mt-6 space-y-4"
          onSubmit={form.handleSubmit(submit)}
          noValidate
        >
          <label>
            Name
            <Input {...form.register("name")} />
          </label>
          <label>
            Email
            <Input type="email" {...form.register("email")} />
          </label>
          <label>
            Password
            <Input type="password" {...form.register("password")} />
          </label>
          {error && <Toast>{error}</Toast>}
          <Button type="submit">Create account</Button>
        </form>
        <p className="mt-4 text-sm">
          Already registered?{" "}
          <Link className="font-bold text-coral" to="/login">
            Sign in
          </Link>
        </p>
      </Card>
    </main>
  );
}
