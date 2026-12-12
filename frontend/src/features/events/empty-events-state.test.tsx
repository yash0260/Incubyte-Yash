import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { EmptyEventsState } from "./empty-events-state";

describe("EmptyEventsState", () => {
  it("offers to clear active filters when no events match", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<EmptyEventsState filtered onClear={onClear} />);
    expect(
      screen.getByText("No events match your filters."),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(onClear).toHaveBeenCalledOnce();
  });

  it("explains when no events exist without showing a clear action", () => {
    render(<EmptyEventsState filtered={false} onClear={() => undefined} />);
    expect(
      screen.getByText("No events are available yet."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Clear filters" }),
    ).not.toBeInTheDocument();
  });
});
