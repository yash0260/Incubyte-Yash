import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { server } from "../../test/server";
import { BookingsPage } from "./bookings-page";

const upcoming = {
  id: "booking-123456",
  tickets: 2,
  totalPricePaise: 99800,
  bookedAt: "2027-01-01T10:00:00.000Z",
  status: "CONFIRMED",
  cancelledAt: null,
  event: {
    id: "event-1",
    eventCode: "E1",
    name: "Future event",
    venue: "Arena",
    category: "CONCERT",
    startsAt: "2027-12-01T10:00:00.000Z",
    ticketPricePaise: 49900,
    seatsAvailable: 8,
  },
} as const;

function renderPage(path = "/bookings"): void {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/bookings" element={<BookingsPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("BookingsPage", () => {
  it("summarises upcoming tickets and moves a cancelled booking into its tab", async () => {
    const user = userEvent.setup();
    let cancelled = false;
    server.use(
      http.get("/api/bookings/me", () =>
        HttpResponse.json([
          {
            ...upcoming,
            status: cancelled ? "CANCELLED" : "CONFIRMED",
            cancelledAt: cancelled ? "2027-01-02T10:00:00.000Z" : null,
          },
        ]),
      ),
      http.post("/api/bookings/booking-123456/cancel", () => {
        cancelled = true;
        return HttpResponse.json({ ...upcoming, status: "CANCELLED" });
      }),
    );
    renderPage();

    expect(await screen.findByText("Future event")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("₹998.00")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel booking" }));
    await user.click(screen.getByRole("button", { name: "Yes, cancel" }));
    await screen.findByRole("tab", { name: "Cancelled 1" });
    await user.click(screen.getByRole("tab", { name: "Cancelled 1" }));
    expect(await screen.findByText("— Cancelled")).toBeInTheDocument();
  });

  it("shows a contextual empty state for a selected empty tab", async () => {
    server.use(http.get("/api/bookings/me", () => HttpResponse.json([])));
    renderPage("/bookings?tab=cancelled");
    expect(await screen.findByText("Nothing cancelled")).toBeInTheDocument();
  });
});
