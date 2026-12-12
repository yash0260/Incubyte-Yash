import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Route, Routes } from "react-router-dom";
import { AuthProvider } from "./features/auth/auth-context";
import { LoginPage } from "./features/auth/login-page";
import { ProtectedRoute } from "./features/auth/protected-route";
import { RegisterPage } from "./features/auth/register-page";
import { EventsDashboard } from "./features/events/dashboard";
import { BookingsPage } from "./features/bookings/bookings-page";
import { AdminEventsPage } from "./features/admin/admin-events-page";
import { SiteHeader } from "./components/site-header";
const queryClient = new QueryClient();
export function App(): React.ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SiteHeader />
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<EventsDashboard />} />
          </Route>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/admin/events" element={<AdminEventsPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </QueryClientProvider>
  );
}
