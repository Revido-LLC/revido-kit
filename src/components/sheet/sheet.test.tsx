// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { domAnimation, LazyMotion, MotionGlobalConfig } from "motion/react";
import type { ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { DatePicker } from "../date-picker/date-picker";
import { DialogTrigger } from "../dialog/dialog";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { Popover, PopoverTrigger } from "../popover/popover";
import { Select } from "../select/select";
import { Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "./sheet";

beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true;
});
afterAll(() => {
  MotionGlobalConfig.skipAnimations = false;
});
afterEach(cleanup);

/** KitProvider (or the app) provides LazyMotion; tests do the same. */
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
  it("shows a bottom grabber, uses 95dvh by default, and lets a consumer veto swipe close", async () => {
    const onRequestClose = vi.fn(() => false);
    const onOpenChange = vi.fn();
    render(<Motion><Sheet side="bottom" isOpen onOpenChange={onOpenChange} onRequestClose={onRequestClose} aria-label="Decision"><SheetBody>Decision body</SheetBody></Sheet></Motion>);
    const panel = document.querySelector('[data-slot="sheet-panel"]') as HTMLElement;
    expect(panel.style.maxHeight).toContain("95dvh");
    const grabber = document.querySelector('[data-slot="sheet-grabber"]')!;
    expect(grabber).toHaveClass("cursor-grab", "active:cursor-grabbing");
    expect(grabber.firstElementChild).toHaveClass("hover:bg-border-strong", "active:bg-foreground-tertiary", "transition-colors", "duration-(--duration-fast)");
    fireEvent.pointerDown(grabber, { pointerId: 1, clientX: 100, clientY: 40 });
    fireEvent.pointerUp(grabber, { pointerId: 1, clientX: 100, clientY: 140 });
    expect(onRequestClose).toHaveBeenCalledOnce();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "Decision" })).toBeInTheDocument();
  });

  it("requests close after a downward swipe and accepts a custom maximum", () => {
    const onRequestClose = vi.fn(() => true);
    const onOpenChange = vi.fn();
    render(<Motion><Sheet side="bottom" isOpen onOpenChange={onOpenChange} onRequestClose={onRequestClose} maxHeight="70vh" aria-label="Decision">Body</Sheet></Motion>);
    expect((document.querySelector('[data-slot="sheet-panel"]') as HTMLElement).style.maxHeight).toMatch(/^min\(70vh, /);
    const grabber = document.querySelector('[data-slot="sheet-grabber"]')!;
    fireEvent.pointerDown(grabber, { pointerId: 1, clientX: 100, clientY: 40 });
    fireEvent.pointerUp(grabber, { pointerId: 1, clientX: 100, clientY: 140 });
    expect(onRequestClose).toHaveBeenCalledOnce();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("keeps the sheet when the finger stops short, goes back up or is taken over by the browser", () => {
    const onRequestClose = vi.fn();
    render(<Motion><Sheet side="bottom" isOpen onRequestClose={onRequestClose} aria-label="Decision">Body</Sheet></Motion>);
    const grabber = document.querySelector('[data-slot="sheet-grabber"]')!;
    const panel = document.querySelector<HTMLElement>('[data-slot="sheet-panel"]')!;
    fireEvent.pointerDown(grabber, { pointerId: 1, clientY: 40 });
    fireEvent.pointerMove(grabber, { pointerId: 1, clientY: 50 });
    expect(panel.style.translate).toBe("0 10px");
    // A second finger changes nothing.
    fireEvent.pointerMove(grabber, { pointerId: 2, clientY: 400 });
    expect(panel.style.translate).toBe("0 10px");
    fireEvent.pointerUp(grabber, { pointerId: 1, clientY: 50 });
    expect(panel.style.translate).toBe("");
    fireEvent.pointerDown(grabber, { pointerId: 1, clientY: 40 });
    fireEvent.pointerMove(grabber, { pointerId: 1, clientY: 300 });
    fireEvent.pointerCancel(grabber, { pointerId: 1 });
    expect(panel.style.translate).toBe("");
    expect(onRequestClose).not.toHaveBeenCalled();
  });

  it("keeps its footer outside the scrolling body with safe area padding", () => {
    render(<Motion><Sheet side="bottom" defaultOpen aria-label="Decision"><SheetBody>Decision body</SheetBody><SheetFooter>Approve</SheetFooter></Sheet></Motion>);
    const body = document.querySelector('[data-slot="dialog-body"]')!;
    const footer = document.querySelector('[data-slot="sheet-footer"]')!;
    expect(body).toHaveClass("overflow-y-auto");
    expect(body.contains(footer)).toBe(false);
    expect(footer).toHaveClass("shrink-0")
    // The panel owns the room for the home bar, so a sheet without a footer has it too.
    expect(document.querySelector('[data-slot="sheet-panel"]')).toHaveClass("pb-(--safe-bottom)");
  });
  it.each([["left", "border-(length:--panel-line)"], ["right", "border-(length:--panel-line)"], ["bottom", "border-t"]] as const)("uses the shared border and drawer layer on the %s side", (side, border) => {
    render(<Example side={side} />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(document.querySelector('[data-slot="sheet-panel"]')).toHaveClass("border-border", border);
    const overlay = document.querySelector('[data-slot="sheet-overlay"]');
    expect(overlay).toHaveClass("z-modal");
    expect(document.querySelector('[data-slot="sheet-panel"]')).toHaveClass("z-modal");
    expect(overlay).not.toHaveClass("z-50");
  });

  it.each(["left", "right"] as const)("floats the %s side panel inset from the viewport with rounded corners and a shadow", (side) => {
    render(<Example side={side} />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const panel = document.querySelector('[data-slot="sheet-panel"]') as HTMLElement;
    // Inset on top, bottom and its own edge (token gap), at every size. Only --drawer-flush takes that away.
    expect(panel).toHaveClass("panel-insets", "top-(--panel-top)", `${side}-(--panel-${side})`, "rounded-(--panel-radius)", "border-(length:--panel-line)", "shadow-dialog");
    expect(panel).not.toHaveClass("inset-y-0", "h-full");
    expect(panel.style.maxWidth).toContain("--panel-gap");
  });

  it("keeps the bottom sheet attached to the bottom edge", () => {
    render(<Example side="bottom" />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const panel = document.querySelector('[data-slot="sheet-panel"]') as HTMLElement;
    expect(panel).toHaveClass("inset-x-0", "bottom-(--keyboard)", "rounded-t-dialog");
  });

  it("opens as a modal dialog on the drawer layer with the token width", () => {
    render(<Example />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const sheet = screen.getByRole("dialog", { name: "Lead details" });
    expect(sheet).toHaveAttribute("data-side", "right");
    expect(sheet).toHaveAccessibleDescription("Acme Corp");
    expect(document.querySelector('[data-slot="sheet-overlay"]')?.className).toContain("z-modal");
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
      expect(document.querySelector('[data-slot="sheet-panel"]')?.className).toContain("z-modal");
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

    it("stays open when the outside target is a portaled listbox", async () => {
      render(
        <Motion>
          <div data-slot="popover-content" role="listbox">
            <button type="button">Portaled option</button>
          </div>
          <Sheet modal={false} isDismissable defaultOpen aria-label="Peek">
            Peek
          </Sheet>
        </Motion>,
      );
      fireEvent.pointerDown(screen.getByRole("button", { name: "Portaled option" }));
      expect(screen.getByRole("dialog", { name: "Peek" })).toBeInTheDocument();
    });
  });

  describe("nested select", () => {
    it("keeps the sheet open when a nested select closes via sheet-chrome click under body pointer-lock", async () => {
      const onOpenChange = vi.fn();
      render(
        <Motion>
          <Sheet isOpen onOpenChange={onOpenChange} aria-label="New Project">
            <SheetHeader>
              <SheetTitle>New Project</SheetTitle>
            </SheetHeader>
            <SheetBody>
              <Select
                aria-label="Deal"
                items={[
                  { id: "a", label: "Acme Mobile App" },
                  { id: "b", label: "Beta Launch" },
                ]}
              />
            </SheetBody>
          </Sheet>
        </Motion>,
      );

      const trigger = screen.getByRole("button", { name: /Deal/ });
      fireEvent.keyDown(trigger, { key: "ArrowDown" });
      fireEvent.keyUp(trigger, { key: "ArrowDown" });
      expect(screen.getByRole("listbox")).toBeInTheDocument();

      // Simulate a nested Radix modal popover: body pointer-events none makes
      // chrome clicks miss the panel and land on documentElement.
      document.body.style.pointerEvents = "none";
      fireEvent.pointerDown(document.documentElement);
      document.body.style.pointerEvents = "";

      expect(document.querySelector(`[role="dialog"][aria-label="New Project"]`)).toBeInTheDocument();
      expect(onOpenChange).not.toHaveBeenCalledWith(false);
    });

    it("keeps the panel pointer-events auto so nested modal popovers can hit sheet chrome", () => {
      render(
        <Motion>
          <Sheet defaultOpen aria-label="Form">
            Body
          </Sheet>
        </Motion>,
      );
      expect(document.querySelector('[data-slot="sheet-panel"]')?.className).toContain("pointer-events-auto");
      expect(document.querySelector('[data-slot="sheet-overlay"]')?.className).toContain("pointer-events-auto");
    });
  });
});

describe("Sheet overlay placement", () => {
  function WithOverlays() {
    return (
      <Motion>
        <DialogTrigger>
          <Button>Open</Button>
          <Sheet aria-label="Invoice" size="lg">
            <SheetBody>
              <PopoverTrigger>
                <Button>Filter</Button>
                <Popover aria-label="Add filter" size="xl"><p>Fields</p></Popover>
              </PopoverTrigger>
              <MenuTrigger>
                <Button>Add line</Button>
                <Menu aria-label="Add line"><MenuItem id="a">Service</MenuItem></Menu>
              </MenuTrigger>
              <DatePicker label="Invoice date" />
            </SheetBody>
          </Sheet>
        </DialogTrigger>
      </Motion>
    );
  }

  it("opens popovers, menus and calendars in a viewport-origin host inside the panel", () => {
    render(<WithOverlays />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const panel = document.querySelector('[data-slot="sheet-panel"]')!;
    const host = panel.querySelector('[data-slot="overlay-host"]')!;
    expect(host).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    expect(host.contains(document.querySelector('[data-slot="popover"]'))).toBe(true);
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Add filter" }), { key: "Escape" });

    fireEvent.click(screen.getByRole("button", { name: "Add line" }));
    expect(host.contains(document.querySelector('[data-slot="menu-popover"]'))).toBe(true);
  });

  it("keeps a wide popover's width cap on the viewport token, which the host narrows to the drawer", () => {
    render(<WithOverlays />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    const popover = document.querySelector('[data-slot="popover"]') as HTMLElement;
    expect(popover).toHaveClass("w-(--popover-width-xl)", "max-w-(--popover-viewport-max)");
    expect(popover.closest('[data-slot="overlay-host"]')).toBeTruthy();
  });
});
