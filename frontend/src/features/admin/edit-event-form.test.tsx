import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { EditEventForm } from "./edit-event-form";

const event = {
  id: "event-1",
  eventCode: "UNCHANGED",
  name: "Original Event",
  venue: "Town Hall",
  category: "CONCERT" as const,
  startsAt: "2027-06-01T12:30:00.000Z",
  ticketPricePaise: 12345,
  seatsAvailable: 20,
};

describe("EditEventForm", () => {
  it("pre-fills the existing event using rupees and local date-time", () => {
    render(<EditEventForm event={event} onSave={async () => undefined} />);
    expect(screen.getByLabelText("Event code")).toHaveValue("UNCHANGED");
    expect(screen.getByLabelText("Price (₹)")).toHaveValue(123.45);
    const date = new Date(event.startsAt);
    const localValue = new Date(
      date.getTime() - date.getTimezoneOffset() * 60_000,
    )
      .toISOString()
      .slice(0, 16);
    expect(screen.getByLabelText("Starts at")).toHaveValue(localValue);
  });

  it("converts edited rupees to paise before saving", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<EditEventForm event={event} onSave={onSave} />);
    await user.clear(screen.getByLabelText("Price (₹)"));
    await user.type(screen.getByLabelText("Price (₹)"), "199.99");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "event-1",
        eventCode: "UNCHANGED",
        ticketPricePaise: 19999,
      }),
    );
  });

  it("displays a duplicate-code server error", async () => {
    const user = userEvent.setup();
    render(
      <EditEventForm
        event={event}
        onSave={async () => {
          throw new Error("An event with this event code already exists.");
        }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "An event with this event code already exists.",
    );
  });
});
