import { Link } from "react-router-dom";

import { useAuth } from "../features/auth/auth-context";

export function SiteHeader(): React.ReactElement {
  const { user, signOut } = useAuth();

  return (
    <header className="border-b border-ink/10 bg-white">
      <nav
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 p-4 sm:px-6"
        aria-label="Primary navigation"
      >
        <Link className="text-lg font-black tracking-tight" to="/">
          SEATWISE
        </Link>
        <div className="flex items-center gap-4">
          {user === null ? (
            <>
              <Link
                className="font-semibold text-ink hover:text-coral focus:outline-none focus:ring-2 focus:ring-coral"
                to="/login"
              >
                Sign in
              </Link>
              <Link
                className="rounded-xl bg-coral px-3 py-2 font-semibold text-white focus:outline-none focus:ring-2 focus:ring-coral"
                to="/register"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <Link to="/bookings">My bookings</Link>
              {user.role === "ADMIN" && (
                <Link to="/admin/events">Manage events</Link>
              )}
              <button className="font-semibold" onClick={signOut}>
                Sign out
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
