// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

afterEach(cleanup);

function Example({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
  return (
    <DialogTrigger onOpenChange={onOpenChange}>
      <Button>Open</Button>
      <Dialog size="lg">
        <DialogHeader>
          <DialogTitle>Edit project</DialogTitle>
          <DialogDescription>Change the name and owner.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <input aria-label="Name" />
        </DialogBody>
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
          <Button>Save</Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  );
}

describe("Dialog", () => {
  it("puts the backdrop below the modal panel while retaining dismissal", async () => {
    const onOpenChange = vi.fn();
    render(<Dialog isOpen aria-label="Image preview" onOpenChange={onOpenChange}><DialogBody>Preview</DialogBody></Dialog>);
    expect(document.querySelector('[data-slot="dialog-overlay"]')).toHaveClass("z-modal");
    expect(document.querySelector('[data-slot="dialog-overlay"] > *')).toHaveClass("z-modal");
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Image preview" }), { key: "Escape" });
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });
  it("opens from its trigger with dialog semantics, title and description", () => {
    render(<Example />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const dialog = screen.getByRole("dialog", { name: "Edit project" });
    expect(dialog).toHaveAttribute("data-size", "lg");
    expect(dialog).toHaveAccessibleDescription("Change the name and owner.");
    expect(dialog.className).toContain("rounded-dialog");
    const body = document.querySelector('[data-slot="dialog-body"]');
    expect(body?.className).toContain("flex-col");
    expect(body?.className).toContain("gap-3");
  });

  it("puts the backdrop on the dialog layer", () => {
    render(<Example />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const overlay = document.querySelector('[data-slot="dialog-overlay"]');
    expect(overlay?.className).toContain("z-modal");
    expect(overlay?.className).toContain("bg-overlay");
  });

  // Regression: React Aria keeps a closing overlay mounted until what runs at close has settled. A keyframe animation
  // keyed on data-entering could be cancelled mid-close, never settle, and leave an invisible overlay intercepting every
  // click. jsdom has no Web Animations: this pins the classes, e2e/overlay-motion.spec.ts opens and closes for real.
  it("moves with transitions only, and lets clicks through while it closes", () => {
    render(<Example />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const overlay = document.querySelector('[data-slot="dialog-overlay"]');
    const modal = overlay?.firstElementChild;
    for (const element of [overlay, modal]) {
      expect(element?.className).not.toContain("animate-");
      expect(element?.className).toContain("motion-reduce:transition-none");
      expect(element).toHaveClass("exiting:pointer-events-none");
    }
    expect(screen.getByRole("dialog")).toHaveClass("in-data-exiting:pointer-events-none");
  });

  it("closes on Escape", async () => {
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("closes from DialogClose", async () => {
    render(<Example />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("can be controlled without a trigger and top-aligned", () => {
    render(
      <Dialog isOpen onOpenChange={() => {}} placement="top" aria-label="Search">
        <DialogBody>Results</DialogBody>
      </Dialog>,
    );
    expect(screen.getByRole("dialog", { name: "Search" })).toBeInTheDocument();
    expect(document.querySelector('[data-slot="dialog-overlay"]')?.className).toContain("items-start");
  });

  it("supports full size for near-fullscreen surfaces", () => {
    render(
      <Dialog isOpen onOpenChange={() => {}} size="full" aria-label="Expanded record">
        <DialogBody>Record</DialogBody>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Expanded record" });
    expect(dialog).toHaveAttribute("data-size", "full");
    expect(dialog.parentElement?.className).toContain("max-w-none");
    expect(dialog.parentElement?.className).toContain("h-full");
  });

  it("gives an icon before the title its own space and center line, and wraps a footer only when it must", () => {
    render(<Dialog isOpen onOpenChange={vi.fn()}><DialogHeader><DialogTitle><svg data-testid="icon" />Sign in needed</DialogTitle></DialogHeader><DialogFooter data-testid="footer"><DialogClose>Later</DialogClose></DialogFooter></Dialog>);
    const title = screen.getByRole("heading", { name: "Sign in needed" });
    expect(title.className).toMatch(/has-\[>:is\(svg,\[data-slot=icon-tile\]\)\]:gap-2/);
    expect(title.className).toMatch(/has-\[>:is\(svg,\[data-slot=icon-tile\]\)\]:items-center/);
    expect(screen.getByTestId("footer")).toHaveClass("flex-wrap", "justify-end");
  });
});
