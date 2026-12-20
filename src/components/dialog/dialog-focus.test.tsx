// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StrictMode, useRef, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../button/button";
import { Dialog, DialogBody, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";

afterEach(cleanup);

describe("Dialog focus targets", () => {
  it("focuses initialFocusRef instead of the first tabbable element", async () => {
    function Example() {
      const searchRef = useRef<HTMLInputElement>(null);
      return (
        <DialogTrigger>
          <Button>Open</Button>
          <Dialog initialFocusRef={searchRef} aria-label="Edit project">
            <DialogBody>
              <input aria-label="Name" />
              <input aria-label="Search" ref={searchRef} />
            </DialogBody>
          </Dialog>
        </DialogTrigger>
      );
    }
    render(<Example />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus());
  });

  it("moves focus to finalFocusRef on close when the trigger unmounted while open", async () => {
    function Example() {
      const finalFocusRef = useRef<HTMLButtonElement>(null);
      const [showTrigger, setShowTrigger] = useState(true);
      return (
        <>
          <DialogTrigger
            onOpenChange={(open) => {
              if (open) setShowTrigger(false);
            }}
          >
            {showTrigger ? <Button>Open</Button> : <span data-testid="trigger-gone" />}
            <Dialog finalFocusRef={finalFocusRef} aria-label="Edit project">
              <DialogHeader>
                <DialogTitle>Edit project</DialogTitle>
              </DialogHeader>
              <DialogBody>
                <input aria-label="Name" />
              </DialogBody>
            </Dialog>
          </DialogTrigger>
          <button type="button" ref={finalFocusRef}>
            Fallback
          </button>
        </>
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

  it("does not steal focus to finalFocusRef during React StrictMode effect replay", async () => {
    function Example() {
      const finalFocusRef = useRef<HTMLButtonElement>(null);
      return (
        <StrictMode>
          <DialogTrigger>
            <Button>Open</Button>
            <Dialog finalFocusRef={finalFocusRef} aria-label="Edit project">
              <DialogBody>
                <input aria-label="Name" autoFocus />
              </DialogBody>
            </Dialog>
          </DialogTrigger>
          <button type="button" ref={finalFocusRef}>
            Fallback
          </button>
        </StrictMode>
      );
    }
    render(<Example />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    expect(screen.getByRole("button", { name: "Fallback", hidden: true })).not.toHaveFocus();
  });
});
