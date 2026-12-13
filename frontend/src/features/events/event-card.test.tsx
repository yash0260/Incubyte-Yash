import { render, screen } from "@testing-library/react";

import { EventCard } from "./event-card";

const futureEvent = {
  id: "event-1",
  eventCode: "SHOW-1",
  name: "Future Show",
  venue: "Town Hall",
  category: "CONCERT" as const,
  startsAt: new Date(Date.now() + 86_400_000).toISOString(),
  ticketPricePaise: 12500,
  seatsAvailable: 3,
};

describe("EventCard booking availability", () => {
  it("disables booking with Sold out when no seats remain", () => {
    render(
      <EventCard
        event={{ ...futureEvent, seatsAvailable: 0 }}
        onBook={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
  });

  it("disables booking with Event started when the event has started", () => {
    render(
      <EventCard
        event={{
          ...futureEvent,
          startsAt: new Date(Date.now() - 1_000).toISOString(),
        }}
        onBook={() => undefined}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Event started" }),
    ).toBeDisabled();
  });

  it("calls out few remaining seats and an event that starts soon", () => {
    render(
      <EventCard
        event={{
          ...futureEvent,
          seatsAvailable: 6,
          startsAt: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
        }}
        onBook={() => undefined}
      />,
    );

    expect(screen.getByText("Few seats left")).toBeInTheDocument();
    expect(screen.getByText("Starts soon")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-label",
      "6 seats remaining",
    );
  });
});
