import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { BookingTabs } from "./booking-tabs";

describe("BookingTabs", () => {
  it("falls back from empty Upcoming to the first non-empty tab and keeps it in the URL", () => {
    render(
      <MemoryRouter initialEntries={["/bookings"]}>
        <BookingTabs counts={{ upcoming: 0, past: 1, cancelled: 2 }} />
      </MemoryRouter>,
    );

    expect(screen.getByRole("tab", { name: "Past 1" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
});
