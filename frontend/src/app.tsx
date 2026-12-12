import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Link, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./features/auth/auth-context";
import { LoginPage } from "./features/auth/login-page";
import { ProtectedRoute } from "./features/auth/protected-route";
import { RegisterPage } from "./features/auth/register-page";
const queryClient = new QueryClient();
function Home(): React.ReactElement {
  const { user, signOut } = useAuth();
  return (
    <main className="min-h-screen bg-mist">
      <nav className="mx-auto flex max-w-6xl items-center justify-between p-6">
        <Link className="text-xl font-black" to="/">
          SEATWISE
        </Link>
        <div className="flex gap-4">
          {user === null ? (
            <>
              <Link to="/login">Sign in</Link>
              <Link to="/register">Register</Link>
            </>
          ) : (
            <>
              <Link to="/bookings">My bookings</Link>
              {user.role === "ADMIN" && (
                <Link to="/admin/events">Manage events</Link>
              )}
              <button onClick={signOut}>Sign out</button>
            </>
          )}
        </div>
      </nav>
      <section className="mx-auto max-w-6xl p-6">
        <p className="font-bold uppercase tracking-[.2em] text-coral">
          Tickets without the fuss
        </p>
        <h1 className="mt-3 max-w-xl text-5xl font-black">
          Find the moments worth leaving home for.
        </h1>
      </section>
    </main>
  );
}
export function App(): React.ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/bookings" element={<p>My bookings</p>} />
            <Route path="/admin/events" element={<p>Manage events</p>} />
          </Route>
        </Routes>
      </AuthProvider>
    </QueryClientProvider>
  );
}
