import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import { AuthProvider } from "./auth-context";
import { LoginPage } from "./login-page";
import { ProtectedRoute } from "./protected-route";

describe("authentication UI", () => {
  it("shows validation errors before a login request", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(
      await screen.findByText("Enter a valid email address."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Password must contain at least 8 characters."),
    ).toBeInTheDocument();
  });

  it("toggles password visibility accessibly", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    const password = screen.getByLabelText("Password");
    expect(password).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");
    expect(
      screen.getByRole("button", { name: "Hide password" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("redirects logged-out visitors from a protected route and remembers it", () => {
    function LoginLocation(): React.ReactElement {
      const location = useLocation();
      return (
        <p>
          {(location.state as { from?: { pathname: string } } | null)?.from
            ?.pathname ?? "missing return path"}
        </p>
      );
    }

    render(
      <MemoryRouter initialEntries={["/bookings"]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginLocation />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/bookings" element={<p>Bookings</p>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText("/bookings")).toBeInTheDocument();
  });
});
