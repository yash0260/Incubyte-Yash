import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./auth-context";
export function ProtectedRoute(): React.ReactElement {
  return useAuth().user === null ? (
    <Navigate to="/login" replace />
  ) : (
    <Outlet />
  );
}
