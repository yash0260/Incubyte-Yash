import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import { AuthProvider } from "./auth-context";
import { RegisterPage } from "./register-page";

describe("RegisterPage password guidance", () => {
  it("shows labelled validation feedback before sending an incomplete form", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AuthProvider>
          <RegisterPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Enter your name.")).toBeInTheDocument();
    expect(
      screen.getByText("Enter a valid email address."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Password must contain at least 8 characters."),
    ).toBeInTheDocument();
  });

  it("updates the eight-character checklist as the password is entered", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AuthProvider>
          <RegisterPage />
        </AuthProvider>
      </MemoryRouter>,
    );
    const password = screen.getByLabelText("Password");

    expect(screen.getByText(/At least 8 characters/)).toHaveAttribute(
      "data-met",
      "false",
    );
    await user.type(password, "long-enough");
    expect(screen.getByText(/At least 8 characters/)).toHaveAttribute(
      "data-met",
      "true",
    );
  });
});
