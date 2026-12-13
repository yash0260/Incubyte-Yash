import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { server } from "../../test/server";
import { EventsDashboard } from "./dashboard";

const events = [
  {
    id: "concert",
    eventCode: "CON-1",
    name: "Concert first",
    venue: "Arena",
    category: "CONCERT",
    startsAt: "2027-06-10T18:00:00.000Z",
    ticketPricePaise: 49900,
    seatsAvailable: 2,
  },
  {
    id: "sports",
    eventCode: "SPO-1",
    name: "Sports second",
    venue: "Stadium",
    category: "SPORTS",
    startsAt: "2027-06-12T18:00:00.000Z",
    ticketPricePaise: 19900,
    seatsAvailable: 10,
  },
] as const;

function renderDashboard(path = "/"): ReturnType<typeof render> {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<EventsDashboard />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("EventsDashboard", () => {
  afterEach(() => vi.restoreAllMocks());

  it("sends selected category filters through the URL and search request", async () => {
    const user = userEvent.setup();
    let requestedSearch = "";
    server.use(
      http.get("/api/events", () => HttpResponse.json(events)),
      http.get("/api/events/search", ({ request }) => {
        requestedSearch = new URL(request.url).search;
        return HttpResponse.json([events[0]]);
      }),
    );
    renderDashboard();

    await screen.findByText("Concert first");
    await user.click(screen.getByRole("button", { name: "Concert" }));

    await waitFor(() => expect(requestedSearch).toBe("?category=CONCERT"));
    expect(await screen.findByText("Concert first")).toBeInTheDocument();
  });

  it("sorts visible results when price sorting is selected", async () => {
    const user = userEvent.setup();
    server.use(http.get("/api/events", () => HttpResponse.json(events)));
    renderDashboard();

    await screen.findByText("Concert first");
    await user.selectOptions(screen.getByLabelText("Sort events"), "price-asc");

    await waitFor(() => {
      const headings = screen.getAllByRole("heading", { level: 2 });
      expect(headings.map((heading) => heading.textContent)).toEqual([
        "Sports second",
        "Concert first",
      ]);
    });
  });

  it("keeps secondary filters in a closed panel until the user opens it", async () => {
    const user = userEvent.setup();
    server.use(http.get("/api/events", () => HttpResponse.json(events)));
    renderDashboard();

    await screen.findByText("Concert first");
    expect(screen.queryByLabelText("Venue")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /filters/i }));
    expect(screen.getByLabelText("Venue")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByLabelText("Venue")).not.toBeInTheDocument();
  });

  it("converts rupees to paise, limits the ticket stepper, and posts a booking", async () => {
    const user = userEvent.setup();
    let bookedPayload: unknown;
    server.use(
      http.get("/api/events", () => HttpResponse.json(events)),
      http.post("/api/events/concert/book", async ({ request }) => {
        bookedPayload = await request.json();
        return HttpResponse.json({ id: "booking-1" }, { status: 201 });
      }),
      http.get("/api/events/search", ({ request }) => {
        expect(new URL(request.url).searchParams.get("minPrice")).toBe("49900");
        return HttpResponse.json([events[0]]);
      }),
    );
    renderDashboard();

    await screen.findByText("Concert first");
    await user.click(screen.getByRole("button", { name: /filters/i }));
    await user.clear(screen.getByLabelText("Min price (₹)"));
    await user.type(screen.getByLabelText("Min price (₹)"), "499");
    await waitFor(() =>
      expect(screen.getByText("Concert first")).toBeInTheDocument(),
    );
    await user.click(screen.getAllByRole("button", { name: "Book" })[0]!);
    await user.click(screen.getByRole("button", { name: "Increase tickets" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("₹998.00");
    expect(
      screen.getByRole("button", { name: "Increase tickets" }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Confirm booking" }));

    await waitFor(() => expect(bookedPayload).toEqual({ tickets: 2 }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows a retryable error when events cannot be loaded", async () => {
    server.use(
      http.get("/api/events", () =>
        HttpResponse.json(
          { error: { code: "UNAVAILABLE", message: "Try again later." } },
          { status: 503 },
        ),
      ),
    );
    renderDashboard();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Try again later.",
    );
  });
});
