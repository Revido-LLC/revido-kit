// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { Meter } from "./meter";

vi.mock("../tooltip/tooltip", () => ({ Tooltip: ({ children, crossOffset }: { children: ReactNode; crossOffset: number }) =>
  <div data-testid="tooltip-anchor" data-offset={crossOffset}>{children}</div> }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Meter tooltip positioning", () => {
  it("moves the tooltip anchor with each active segment and resets for keyboard focus", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      width: 400, height: 16, x: 0, y: 0, left: 0, right: 400, top: 0, bottom: 16, toJSON: () => ({}),
    });
    const { container } = render(<Meter label="Progress" value={60} max={100} segments={[
      { id: "done", label: "Done", value: 60, tone: "primary" },
      { id: "review", label: "Review", value: 10, tone: "info", variant: "projected" },
    ]} />);
    const anchor = screen.getByTestId("tooltip-anchor");
    fireEvent.mouseEnter(container.querySelector('[data-meter-segment="done"]')!);
    expect(Number(anchor.dataset.offset)).toBeCloseTo(-80);
    fireEvent.mouseEnter(container.querySelector('[data-meter-segment="review"]')!);
    expect(Number(anchor.dataset.offset)).toBeCloseTo(60);
    fireEvent.mouseEnter(container.querySelector("[data-meter-remainder]")!);
    expect(Number(anchor.dataset.offset)).toBeCloseTo(140);
    fireEvent.mouseLeave(screen.getByRole("progressbar"));
    act(() => screen.getByRole("progressbar").focus());
    expect(Number(anchor.dataset.offset)).toBe(0);
  });
});
