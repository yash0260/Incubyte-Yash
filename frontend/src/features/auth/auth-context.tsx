import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { useNavigate } from "react-router-dom";
import { onUnauthorized, setToken, type AuthUser } from "../../lib/api";
interface AuthContextValue {
  user: AuthUser | null;
  signIn: (token: string, user: AuthUser) => void;
  signOut: () => void;
}
const AuthContext = createContext<AuthContextValue | undefined>(undefined);
export function AuthProvider({
  children,
}: PropsWithChildren): React.ReactElement {
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem("seatwise-user");
    return stored === null ? null : (JSON.parse(stored) as AuthUser);
  });
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      signIn: (token, nextUser) => {
        setToken(token);
        localStorage.setItem("seatwise-user", JSON.stringify(nextUser));
        setUser(nextUser);
      },
      signOut: () => {
        setToken(null);
        localStorage.removeItem("seatwise-user");
        setUser(null);
      },
    }),
    [user],
  );
  useEffect(() => {
    onUnauthorized(() => {
      value.signOut();
      navigate("/login", { replace: true, state: { sessionExpired: true } });
    });
  }, [navigate, value]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined)
    throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
