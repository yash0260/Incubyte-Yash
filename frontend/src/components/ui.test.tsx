import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Modal } from "./ui";

describe("Modal", () => {
  it("closes on Escape and gives the dialog an accessible label", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal title="Book your tickets" onClose={onClose}>
        <button type="button">Confirm</button>
      </Modal>,
    );

    expect(
      screen.getByRole("dialog", { name: "Book your tickets" }),
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });
});
