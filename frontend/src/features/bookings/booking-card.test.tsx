import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { BookingCard } from "./booking-card";

const booking = {
  id: "booking-1",
  tickets: 2,
  totalPricePaise: 25000,
  bookedAt: new Date().toISOString(),
  status: "CONFIRMED" as const,
  cancelledAt: null,
  event: {
    id: "event-1",
    eventCode: "SHOW-1",
    name: "Future Show",
    venue: "Town Hall",
    category: "CONCERT" as const,
    startsAt: new Date(Date.now() + 86_400_000).toISOString(),
    ticketPricePaise: 12500,
    seatsAvailable: 3,
  },
};

describe("BookingCard cancellation availability", () => {
  it("uses singular ticket copy for one ticket", () => {
    render(
      <BookingCard
        booking={{ ...booking, tickets: 1 }}
        onCancel={() => undefined}
      />,
    );
    expect(screen.getByText(/1 ticket ·/)).toBeInTheDocument();
    expect(screen.queryByText(/1 tickets ·/)).not.toBeInTheDocument();
  });

  it("shows the event venue and a short booking reference", () => {
    render(<BookingCard booking={booking} onCancel={() => undefined} />);

    expect(screen.getByText("Town Hall")).toBeInTheDocument();
    expect(screen.getByText("Ref: KING-1")).toBeInTheDocument();
  });

  it("shows cancel only for a confirmed booking before the event begins", () => {
    render(<BookingCard booking={booking} onCancel={() => undefined} />);
    expect(
      screen.getByRole("button", { name: "Cancel booking" }),
    ).toBeEnabled();
  });

  it("asks for confirmation before cancelling and describes the released tickets", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<BookingCard booking={booking} onCancel={onCancel} />);

    await user.click(screen.getByRole("button", { name: "Cancel booking" }));

    expect(screen.getByRole("dialog")).toHaveTextContent(
      "Cancel this booking?",
    );
    expect(screen.getByRole("dialog")).toHaveTextContent(
      "2 tickets will be released back to the event",
    );
    expect(onCancel).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Yes, cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("hides cancellation for cancelled or started bookings", () => {
    const { rerender } = render(
      <BookingCard
        booking={{
          ...booking,
          status: "CANCELLED",
          cancelledAt: new Date().toISOString(),
        }}
        onCancel={() => undefined}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Cancel booking" }),
    ).not.toBeInTheDocument();
    rerender(
      <BookingCard
        booking={{
          ...booking,
          event: {
            ...booking.event,
            startsAt: new Date(Date.now() - 1_000).toISOString(),
          },
        }}
        onCancel={() => undefined}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Cancel booking" }),
    ).not.toBeInTheDocument();
  });
});
