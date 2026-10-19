// @vitest-environment jsdom
import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HoldToConfirmButton } from "./hold-to-confirm-button";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/** Pointer down/up as React Aria sees them (it listens to pointer events when the environment has them, else mouse). */
function pointer(element: Element, type: "down" | "up") {
  if (typeof PointerEvent !== "undefined") {
    const event = createEvent[type === "down" ? "pointerDown" : "pointerUp"](element, {
      pointerId: 1,
      pointerType: "mouse",
      button: 0,
      width: 1,
      height: 1,
      isPrimary: true,
    });
    fireEvent(element, event);
  }
  fireEvent[type === "down" ? "mouseDown" : "mouseUp"](element, { button: 0 });
}

const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

describe("HoldToConfirmButton", () => {
  it("confirms only after the press is held for the full duration", () => {
    const onConfirm = vi.fn();
    render(
      <HoldToConfirmButton holdDurationMs={1000} onConfirm={onConfirm}>
        Delete
      </HoldToConfirmButton>,
    );
    const button = screen.getByRole("button", { name: "Delete" });
    pointer(button, "down");
    advance(999);
    expect(onConfirm).not.toHaveBeenCalled();
    advance(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    pointer(button, "up");
    advance(2000);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("cancels when released early (negative case)", () => {
    const onConfirm = vi.fn();
    render(<HoldToConfirmButton holdDurationMs={1000} onConfirm={onConfirm}>Delete</HoldToConfirmButton>);
    const button = screen.getByRole("button", { name: "Delete" });
    pointer(button, "down");
    advance(600);
    pointer(button, "up");
    advance(2000);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(button.querySelector<HTMLElement>('[data-slot="hold-to-confirm-fill"]')?.style.transform).toBe("scaleX(0)");
  });

  it("supports holding Space or Enter, and cancels on early key up", () => {
    const onConfirm = vi.fn();
    render(<HoldToConfirmButton holdDurationMs={1000} onConfirm={onConfirm}>Delete</HoldToConfirmButton>);
    const button = screen.getByRole("button", { name: "Delete" });
    button.focus();
    fireEvent.keyDown(button, { key: " " });
    advance(500);
    fireEvent.keyUp(button, { key: " " });
    advance(1000);
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyDown(button, { key: "Enter", repeat: true });
    advance(1000);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.keyUp(button, { key: "Enter" });
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("treats a virtual click (screen reader activation, no hold possible) as the confirmation", () => {
    const onConfirm = vi.fn();
    render(<HoldToConfirmButton onConfirm={onConfirm}>Delete</HoldToConfirmButton>);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("describes the hold without putting the hint in the accessible name", () => {
    render(<HoldToConfirmButton holdDurationMs={1500} onConfirm={() => {}}>Delete</HoldToConfirmButton>);
    const button = screen.getByRole("button", { name: "Delete" });
    expect(button).toHaveAccessibleDescription("Press and hold for 1.5 seconds to confirm.");
  });

  it("accepts a localised hint and keeps a caller's aria-describedby", () => {
    render(
      <>
        <p id="extra">Extra</p>
        <HoldToConfirmButton aria-describedby="extra" holdHint="Mantén pulsado 2 segundos" onConfirm={() => {}}>
          Eliminar
        </HoldToConfirmButton>
      </>,
    );
    expect(screen.getByRole("button", { name: "Eliminar" })).toHaveAccessibleDescription("Extra Mantén pulsado 2 segundos");
  });

  it("does not confirm while disabled or loading", () => {
    const onConfirm = vi.fn();
    const { rerender } = render(<HoldToConfirmButton disabled onConfirm={onConfirm}>Delete</HoldToConfirmButton>);
    pointer(screen.getByRole("button", { name: "Delete" }), "down");
    advance(5000);
    expect(onConfirm).not.toHaveBeenCalled();
    rerender(<HoldToConfirmButton loading onConfirm={onConfirm}>Delete</HoldToConfirmButton>);
    expect(screen.getByRole("button", { name: "Delete" })).toHaveAttribute("aria-busy", "true");
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("uses the variant's fill tone", () => {
    render(<HoldToConfirmButton variant="danger" onConfirm={() => {}}>Delete</HoldToConfirmButton>);
    const fill = screen.getByRole("button", { name: "Delete" }).querySelector('[data-slot="hold-to-confirm-fill"]');
    expect(fill?.className).toContain("bg-destructive/25");
    expect(screen.getByRole("button", { name: "Delete" })).toHaveAttribute("data-variant", "danger");
  });
});
