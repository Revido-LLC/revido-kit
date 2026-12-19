// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { domAnimation, LazyMotion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../button/button";
import { DialogTrigger } from "../dialog/dialog";
import { Sheet, SheetBody, SheetHeader, SheetTitle } from "./sheet";

afterEach(cleanup);

/** KitProvider (or the app) provides LazyMotion; tests do the same. */
function Motion({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}

describe("Sheet focus targets", () => {
  it("focuses initialFocusRef instead of the first tabbable element", async () => {
    function Example() {
      const filterRef = useRef<HTMLInputElement>(null);
      return (
        <Motion>
          <DialogTrigger>
            <Button>Open</Button>
            <Sheet initialFocusRef={filterRef} aria-label="Filters">
              <SheetBody>
                <input aria-label="Search" />
                <input aria-label="Filter" ref={filterRef} />
              </SheetBody>
            </Sheet>
          </DialogTrigger>
        </Motion>
      );
    }
    render(<Example />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Filter" })).toHaveFocus());
  });

  it("moves focus to finalFocusRef on close when the trigger unmounted while open", async () => {
    function Example() {
      const finalFocusRef = useRef<HTMLButtonElement>(null);
      const [showTrigger, setShowTrigger] = useState(true);
      return (
        <Motion>
          <DialogTrigger
            onOpenChange={(open) => {
              if (open) setShowTrigger(false);
            }}
          >
            {showTrigger ? <Button>Open</Button> : <span data-testid="trigger-gone" />}
            <Sheet finalFocusRef={finalFocusRef} aria-label="Lead details">
              <SheetHeader>
                <SheetTitle>Lead details</SheetTitle>
              </SheetHeader>
              <SheetBody>
                <input aria-label="Name" />
              </SheetBody>
            </Sheet>
          </DialogTrigger>
          <button type="button" ref={finalFocusRef}>
            Fallback
          </button>
        </Motion>
      );
    }
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Open" });
    trigger.focus();
    fireEvent.click(trigger);
    await waitFor(() => expect(screen.queryByRole("button", { name: "Open" })).toBeNull());
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(screen.getByRole("button", { name: "Fallback" })).toHaveFocus());
  });
});
