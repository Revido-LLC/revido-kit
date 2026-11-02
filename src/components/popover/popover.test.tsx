// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../button/button";
import { DialogClose } from "../dialog/dialog";
import { Popover, PopoverTrigger } from "./popover";
import { examples } from "./popover.examples";

afterEach(cleanup);

function Example() {
  return (
    <PopoverTrigger>
      <Button>Due date</Button>
      <Popover aria-label="Pick a due date">
        <p>Calendar here</p>
        <DialogClose>Done</DialogClose>
      </Popover>
    </PopoverTrigger>
  );
}

describe("Popover", () => {
  it("opens from its trigger as a labelled dialog on the popover layer", () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Due date" });
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Pick a due date" })).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const surface = document.querySelector('[data-slot="popover"]');
    expect(surface?.className).toContain("z-popover");
    expect(surface?.className).toContain("shadow-popover");
  });

  it("closes on Escape and from DialogClose", async () => {
    render(<Example />);
    fireEvent.click(screen.getByRole("button", { name: "Due date" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    fireEvent.click(screen.getByRole("button", { name: "Due date" }));
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("saves a Quick edit selection and closes the popover", async () => {
    const quickEdit = examples.find((example) => example.name === "Quick edit")!;
    render(quickEdit.render());

    fireEvent.click(screen.getByRole("button", { name: "Estimate: 3 pts" }));
    expect(screen.getByRole("button", { name: "5" })).toBeVisible();
    expect(screen.getByRole("button", { name: "3" })).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "5" }));
    expect(screen.getByRole("button", { name: "Estimate: 5 pts" })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("button", { name: "5" })).toBeNull());
  });
});
