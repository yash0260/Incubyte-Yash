import { describe, expect, it } from "vitest";

import { sortEvents } from "./dashboard";

const events = [
  {
    id: "late",
    eventCode: "LATE",
    name: "Late show",
    venue: "Hall",
    category: "CONCERT" as const,
    startsAt: "2027-06-12T18:00:00.000Z",
    ticketPricePaise: 99000,
    seatsAvailable: 10,
  },
  {
    id: "soon",
    eventCode: "SOON",
    name: "Soon show",
    venue: "Hall",
    category: "SPORTS" as const,
    startsAt: "2027-06-10T18:00:00.000Z",
    ticketPricePaise: 19900,
    seatsAvailable: 10,
  },
];

describe("event sorting", () => {
  it("sorts by price without mutating the server response", () => {
    expect(sortEvents(events, "price-desc").map((event) => event.id)).toEqual([
      "late",
      "soon",
    ]);
    expect(sortEvents(events, "price-asc").map((event) => event.id)).toEqual([
      "soon",
      "late",
    ]);
    expect(events[0]?.id).toBe("late");
  });
});
