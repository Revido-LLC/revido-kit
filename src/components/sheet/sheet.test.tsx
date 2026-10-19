// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { domAnimation, LazyMotion, MotionGlobalConfig } from "motion/react";
import type { ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { Button } from "../button/button";
import { DialogTrigger } from "../dialog/dialog";
import { Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "./sheet";

beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true;
});
afterAll(() => {
  MotionGlobalConfig.skipAnimations = false;
});
afterEach(cleanup);

/** Apps provide LazyMotion; tests do the same. */
function Motion({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}

function Example(props: { modal?: boolean; side?: "left" | "right" | "bottom" }) {
  return (
    <Motion>
      <DialogTrigger>
        <Button>Open</Button>
        <Sheet {...props}>
          <SheetHeader>
            <SheetTitle>Lead details</SheetTitle>
            <SheetDescription>Acme Corp</SheetDescription>
          </SheetHeader>
          <SheetBody>Body</SheetBody>
          <SheetFooter>
            <SheetClose>Close</SheetClose>
          </SheetFooter>
        </Sheet>
      </DialogTrigger>
    </Motion>
  );
}

describe("Sheet", () => {
  it("opens as a modal dialog on the drawer layer with the token width", () => {
    render(<Example />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const sheet = screen.getByRole("dialog", { name: "Lead details" });
    expect(sheet).toHaveAttribute("data-side", "right");
    expect(sheet).toHaveAccessibleDescription("Acme Corp");
    expect(document.querySelector('[data-slot="sheet-overlay"]')?.className).toContain("z-drawer");
    expect(document.querySelector('[data-slot="sheet-panel"]')?.className).toContain("w-(--drawer-width-md)");
  });

  it("closes on Escape", async () => {
    render(<Example />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("closes from SheetClose", async () => {
    render(<Example side="left" />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("renders without LazyMotion features (m without animation)", async () => {
    render(
      <Sheet defaultOpen aria-label="Filters">
        <SheetClose>Done</SheetClose>
      </Sheet>,
    );
    expect(screen.getByRole("dialog", { name: "Filters" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  describe("non-modal", () => {
    it("has no backdrop and leaves the page interactive", () => {
      render(
        <Motion>
          <button type="button">Outside</button>
          <Sheet modal={false} defaultOpen aria-label="Peek">
            Peek content
          </Sheet>
        </Motion>,
      );
      expect(screen.getByRole("dialog", { name: "Peek" })).toBeInTheDocument();
      expect(document.querySelector('[data-slot="sheet-overlay"]')).toBeNull();
      expect(document.querySelector('[data-slot="sheet-panel"]')?.className).toContain("z-drawer");
      // Not hidden from assistive tech, unlike a modal.
      expect(screen.getByRole("button", { name: "Outside" })).toBeInTheDocument();
    });

    it("closes on Escape from inside", async () => {
      render(
        <Motion>
          <Sheet modal={false} defaultOpen aria-label="Peek">
            <input aria-label="Field" />
          </Sheet>
        </Motion>,
      );
      fireEvent.keyDown(screen.getByRole("textbox", { name: "Field" }), { key: "Escape" });
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    });

    it("closes on outside pointer-down only when dismissable", async () => {
      render(
        <Motion>
          <button type="button">Outside</button>
          <Sheet modal={false} isDismissable defaultOpen aria-label="Peek">
            Peek
          </Sheet>
        </Motion>,
      );
      fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }));
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    });
  });
});
