// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useScrollFade } from "./use-scroll-fade";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function Region({ axis, isOn }: { axis?: "x" | "y"; isOn?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollFade(ref, axis, isOn);
  return <div ref={ref} data-testid="region"><p>Content</p></div>;
}

const browser = (hasTimelines: boolean) => vi.stubGlobal("CSS", { supports: () => hasTimelines });
const region = () => screen.getByTestId("region");
const fades = () => ["start", "end"].map((edge) => region().style.getPropertyValue(`--kit-fade-${edge}`));
const place = (sizes: Record<string, number>) => { for (const [key, value] of Object.entries(sizes)) Object.defineProperty(region(), key, { configurable: true, writable: true, value }); act(() => { fireEvent.scroll(region()); }); };

describe("useScrollFade", () => {
  it("fades the sides that hide more where the browser has no scroll timelines", () => {
    browser(false);
    render(<Region />);
    expect(fades()).toEqual(["0px", "0px"]);
    place({ scrollWidth: 300, clientWidth: 100, scrollLeft: 0 });
    expect(fades()).toEqual(["0px", "min(200px, 1.5rem)"]);
    place({ scrollLeft: 190 });
    expect(fades()).toEqual(["min(190px, 1.5rem)", "min(10px, 1.5rem)"]);
    // Right to left counts below 0.
    place({ scrollLeft: -200 });
    expect(fades()).toEqual(["min(200px, 1.5rem)", "0px"]);
  });

  it("follows a region that scrolls up and down", () => {
    browser(false);
    render(<Region axis="y" />);
    place({ scrollHeight: 300, clientHeight: 100, scrollTop: 50 });
    expect(fades()).toEqual(["min(50px, 1.5rem)", "min(150px, 1.5rem)"]);
  });

  it("leaves the work to the browser where it can, and to nobody while it is off", () => {
    browser(true);
    const { unmount } = render(<Region />);
    place({ scrollWidth: 300, clientWidth: 100, scrollLeft: 0 });
    expect(fades()).toEqual(["", ""]);
    unmount();
    browser(false);
    const { rerender } = render(<Region />);
    expect(fades()).toEqual(["0px", "0px"]);
    rerender(<Region isOn={false} />);
    expect(fades()).toEqual(["", ""]);
  });
});
