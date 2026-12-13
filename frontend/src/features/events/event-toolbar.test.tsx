import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import { EventToolbar } from "./event-toolbar";

describe("EventToolbar", () => {
  it("updates its selected category with a pressed category chip", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <EventToolbar
          activeCategory=""
          onCategoryChange={() => undefined}
          sort="soonest"
          onSortChange={() => undefined}
        />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole("button", { name: "Concert" }));
    expect(screen.getByRole("button", { name: "Concert" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
