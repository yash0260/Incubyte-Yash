import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { BrowserRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";

import { server } from "./test/server";
import { App } from "./app";

describe("App routes", () => {
  afterEach(() => {
    localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  it("redirects a logged-out dashboard visit to sign in", async () => {
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
    expect(
      await screen.findByRole("heading", { name: "Welcome back" }),
    ).toBeInTheDocument();
  });

  it("shows role-aware navigation for a signed-in administrator", async () => {
    localStorage.setItem("seatwise-token", "token");
    localStorage.setItem(
      "seatwise-user",
      JSON.stringify({
        id: "admin",
        name: "Admin",
        email: "admin@example.com",
        role: "ADMIN",
      }),
    );
    server.use(http.get("/api/events", () => HttpResponse.json([])));
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
    expect(
      await screen.findByRole("link", { name: "Manage events" }),
    ).toHaveAttribute("href", "/admin/events");
  });
});
