// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { Peek, PeekBody, PeekClose, PeekTitle, peekWidthFromCookie } from "./peek";

afterEach(cleanup);

describe("Peek", () => {
  it("has its resize handle inside the dialog", () => {
    render(<Peek isOpen onOpenChange={() => {}} aria-label="Record"><PeekBody>Details</PeekBody></Peek>);
    expect(screen.getByRole("dialog")).toContainElement(screen.getByRole("separator", { name: "Resize peek" }));
  });

  it("fills a phone in the record sizes, without a handle", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query === "(width < 40rem)", addEventListener: () => {}, removeEventListener: () => {} }));
    try {
      const view = render(<Peek isOpen onOpenChange={() => {}} size="sm" aria-label="Record"><PeekBody>Details</PeekBody></Peek>);
      expect(screen.queryByRole("separator")).toBeNull();
      view.rerender(<Peek isOpen onOpenChange={() => {}} aria-label="Record"><PeekBody>Details</PeekBody></Peek>);
      expect(screen.getByRole("separator")).toBeInTheDocument();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("renders when open and closes on Escape from inside", () => {
    const onOpenChange = vi.fn();
    render(
      <Peek isOpen onOpenChange={onOpenChange} aria-label="Record">
        <PeekTitle>Alpha</PeekTitle>
        <PeekBody>Details</PeekBody>
      </Peek>,
    );
    expect(screen.getByRole("dialog", { name: "Record" })).toBeTruthy();
    const dialog = screen.getByRole("dialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("expands on Enter, but leaves Enter on a link to the link", () => {
    render(
      <Peek isOpen onOpenChange={() => {}} aria-label="Record">
        <PeekBody>
          <p tabIndex={-1}>Details</p>
          <a href="#pr">Pull request</a>
        </PeekBody>
      </Peek>,
    );
    fireEvent.keyDown(screen.getByRole("link", { name: "Pull request" }), { key: "Enter" });
    expect(screen.getByRole("separator", { name: "Resize peek" })).toBeTruthy();
    fireEvent.keyDown(screen.getByText("Details"), { key: "Enter" });
    expect(screen.queryByRole("separator", { name: "Resize peek" })).toBeNull();
  });

  it("clips instead of hiding overflow, so overlays portaled into the panel can never scroll it", () => {
    render(
      <Peek isOpen onOpenChange={() => {}} aria-label="Record">
        <PeekBody>Details</PeekBody>
      </Peek>,
    );
    const panel = document.querySelector('[data-slot="peek"]') as HTMLElement;
    // Popover, Select, Menu… portal into this panel (ModalPortalContext). `overflow: hidden` keeps it a scroll
    // container, so their boxes let focus/scrollIntoView scroll the whole drawer (Select in Popover at 390 px).
    expect(panel.className).toContain("overflow-clip");
    expect(panel.className).not.toContain("overflow-hidden");
  });

  it("exposes a resize handle when not expanded", () => {
    render(
      <Peek isOpen onOpenChange={() => {}} aria-label="Record">
        <PeekBody>Details</PeekBody>
      </Peek>,
    );
    expect(screen.getByRole("separator", { name: "Resize peek" })).toBeTruthy();
  });

  it("exposes the resize handle as a separator with a value, range and the controlled panel", () => {
    render(
      <Peek isOpen onOpenChange={() => {}} aria-label="Record">
        <PeekBody>Details</PeekBody>
      </Peek>,
    );
    const handle = screen.getByRole("separator", { name: "Resize peek" });
    const panel = document.querySelector('[data-slot="peek"]') as HTMLElement;
    expect(handle).toHaveClass("active:bg-primary", "after:absolute", "after:-inset-x-1", "transition-colors", "duration-(--duration-fast)");
    expect(handle.getAttribute("aria-orientation")).toBe("vertical");
    expect(handle.getAttribute("aria-controls")).toBe(panel.id);
    expect(Number(handle.getAttribute("aria-valuemin"))).toBe(320);
    expect(Number(handle.getAttribute("aria-valuemax"))).toBeGreaterThanOrEqual(320);
    const before = Number(handle.getAttribute("aria-valuenow"));
    expect(Number.isFinite(before)).toBe(true);
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(Number(handle.getAttribute("aria-valuenow"))).toBeGreaterThan(before);
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(Number(handle.getAttribute("aria-valuenow"))).toBe(before);
  });

  it("is not modal while partial width and leaves the page out of inert", () => {
    render(
      <>
        <button type="button">Page</button>
        <Peek isOpen onOpenChange={() => {}} aria-label="Record">
          <PeekBody>Details</PeekBody>
        </Peek>
      </>,
    );
    expect(screen.getByRole("dialog").hasAttribute("aria-modal")).toBe(false);
    expect(document.querySelector("[inert]")).toBeNull();
  });

  it("returns focus to the opener on Escape and on the close button", () => {
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Open</button>
          <Peek isOpen={open} onOpenChange={setOpen} aria-label="Record">
            <PeekBody>Details</PeekBody>
            <PeekClose>Close</PeekClose>
          </Peek>
        </>
      );
    }
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "Open" });
    for (const close of ["escape", "button"]) {
      opener.focus();
      fireEvent.click(opener);
      const panel = document.querySelector('[data-slot="peek"]') as HTMLElement;
      (screen.getByRole("button", { name: "Close" }) as HTMLElement).focus();
      expect(panel.contains(document.activeElement)).toBe(true);
      if (close === "escape") fireEvent.keyDown(document.activeElement!, { key: "Escape" });
      else fireEvent.click(screen.getByRole("button", { name: "Close" }));
      expect(document.activeElement).toBe(opener);
    }
  });

  it("floats inset from the viewport with card chrome (not flush full-bleed)", () => {
    render(
      <Peek isOpen onOpenChange={() => {}} aria-label="Record">
        <PeekBody>Details</PeekBody>
      </Peek>,
    );
    const panel = document.querySelector('[data-slot="peek"]') as HTMLElement;
    expect(panel).toBeTruthy();
    expect(panel.hasAttribute("data-inset")).toBe(true);
    // Rounded and bordered at every width (edge to edge only with --drawer-flush), and inset even without an app shell.
    expect(panel).toHaveClass("panel-insets", "rounded-(--panel-radius)", "top-(--panel-top)", "right-(--panel-right)", "bottom-(--panel-bottom)");
    expect(panel.className).not.toContain("rounded-none");
    expect(panel.className).not.toContain("max-md:");
    expect(panel.className).toContain("shadow-dialog");
    expect(panel.style.getPropertyValue("--panel-inset")).toBe("var(--peek-inset, var(--drawer-inset))");
  });

  it("notifies onExitComplete after isOpen becomes false", async () => {
    const onExitComplete = vi.fn();
    const { rerender } = render(
      <Peek isOpen onOpenChange={() => {}} onExitComplete={onExitComplete} aria-label="Record">
        <PeekBody>Details</PeekBody>
      </Peek>,
    );
    expect(document.querySelector('[data-slot="peek"]')).toBeTruthy();
    rerender(
      <Peek isOpen={false} onOpenChange={() => {}} onExitComplete={onExitComplete} aria-label="Record">
        <PeekBody>Details</PeekBody>
      </Peek>,
    );
    await vi.waitFor(() => expect(onExitComplete).toHaveBeenCalled());
  });
});

describe("peekWidthFromCookie", () => {
  it("parses a width from a cookie header", () => {
    expect(peekWidthFromCookie("revido-peek-width=560; other=1", "revido-peek-width")).toBe(560);
    expect(peekWidthFromCookie(undefined, "revido-peek-width", 480)).toBe(480);
  });
});

describe("Peek resize", () => {
  it.each(["pointerup", "pointercancel"])("stops following the pointer after %s", async (end) => {
    render(<Peek defaultOpen><PeekTitle>Alpha</PeekTitle></Peek>);
    const handle = Object.assign(await screen.findByRole("separator"), { setPointerCapture: () => {}, releasePointerCapture: () => {} });
    const panel = document.querySelector<HTMLElement>('[data-slot="peek"]')!;
    const send = (type: string, clientX: number, target: Element | Document) => fireEvent(target, Object.assign(new MouseEvent(type, { bubbles: true, clientX }), { pointerId: 1 }));
    send("pointerdown", 500, handle);
    send("pointermove", 400, document);
    const width = panel.style.width;
    send(end, 400, handle);
    send("pointermove", 100, document);
    expect(panel.style.width).toBe(width);
    // Without this the browser takes a touch drag for scrolling and cancels it.
    expect(handle).toHaveClass("touch-none");
  });
});
