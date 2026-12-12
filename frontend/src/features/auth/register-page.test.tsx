import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import { AuthProvider } from "./auth-context";
import { RegisterPage } from "./register-page";

describe("RegisterPage password guidance", () => {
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
