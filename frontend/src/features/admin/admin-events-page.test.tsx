import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "../../test/server";
import { AdminEventsPage } from "./admin-events-page";

const event = {
  id: "event-1",
  eventCode: "CODE-1",
  name: "Managed event",
  venue: "Arena",
  category: "CONCERT",
  startsAt: "2027-06-10T18:00:00.000Z",
  ticketPricePaise: 49900,
  seatsAvailable: 5,
} as const;

function renderPage(): void {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <AdminEventsPage />
    </QueryClientProvider>,
  );
}

describe("AdminEventsPage", () => {
  it("lists events and sends create and add-seat payloads", async () => {
    const user = userEvent.setup();
    const payloads: unknown[] = [];
    server.use(
      http.get("/api/events/search", () => HttpResponse.json([event])),
      http.post("/api/events", async ({ request }) => {
        payloads.push(await request.json());
        return HttpResponse.json(event, { status: 201 });
      }),
      http.post("/api/events/event-1/add-seats", async ({ request }) => {
        payloads.push(await request.json());
        return HttpResponse.json(event);
      }),
    );
    renderPage();
    expect(await screen.findByText(/Managed event/)).toBeInTheDocument();

    const create = screen
      .getByRole("button", { name: "Create event" })
      .closest("form")!;
    await user.type(within(create).getByLabelText("Event code"), "NEW-1");
    await user.type(within(create).getByLabelText("Name"), "New event");
    await user.type(within(create).getByLabelText("Venue"), "Hall");
    await user.type(
      within(create).getByLabelText("Starts at"),
      "2027-06-10T18:00",
    );
    await user.type(within(create).getByLabelText("Price (₹)"), "199.99");
    await user.type(within(create).getByLabelText("Seats"), "10");
    await user.click(
      within(create).getByRole("button", { name: "Create event" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Event created.",
    );
    expect(payloads[0]).toEqual(
      expect.objectContaining({ ticketPricePaise: 19999, seatsAvailable: 10 }),
    );

    const add = screen
      .getByRole("button", { name: "Add seats" })
      .closest("form")!;
    await user.type(within(add).getByLabelText("Event ID"), "event-1");
    await user.type(within(add).getByLabelText("Seats to add"), "3");
    await user.click(within(add).getByRole("button", { name: "Add seats" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Seats added.");
    expect(payloads[1]).toEqual({ seats: 3 });
  });

  it("shows the server conflict when deleting an event with bookings", async () => {
    const user = userEvent.setup();
    server.use(
      http.get("/api/events/search", () => HttpResponse.json([event])),
      http.delete("/api/events/event-1", () =>
        HttpResponse.json(
          {
            error: {
              code: "EVENT_HAS_CONFIRMED_BOOKINGS",
              message: "Event has confirmed bookings.",
            },
          },
          { status: 409 },
        ),
      ),
    );
    renderPage();
    await screen.findByText(/Managed event/);
    const form = screen
      .getByRole("button", { name: "Delete event" })
      .closest("form")!;
    await user.type(
      within(form).getByLabelText("Event ID to delete"),
      "event-1",
    );
    await user.click(
      within(form).getByRole("button", { name: "Delete event" }),
    );
    await user.click(screen.getByRole("button", { name: "Confirm delete" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Event has confirmed bookings.",
    );
  });
});
