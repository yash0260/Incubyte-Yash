import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./auth-context";
export function ProtectedRoute(): React.ReactElement {
  const location = useLocation();
  return useAuth().user === null ? (
    <Navigate to="/login" replace state={{ from: location }} />
  ) : (
    <Outlet />
  );
}
