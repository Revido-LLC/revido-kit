// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useMediaQuery } from "./use-media-query";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function Probe() { return <output>{String(useMediaQuery("(max-width: 639px)"))}</output>; }

describe("useMediaQuery", () => {
  it("returns false when the browser lacks matchMedia", () => {
    vi.stubGlobal("matchMedia", undefined);
    render(<Probe />);
    expect(screen.getByRole("status")).toHaveTextContent("false");
  });
  it("updates when the viewport crosses the query and releases its listener", () => {
    let matches = false;
    const listeners = new Set<() => void>();
    const remove = vi.fn((_event: string, listener: () => void) => listeners.delete(listener));
    vi.stubGlobal("matchMedia", () => ({ get matches() { return matches; }, addEventListener: (_event: string, listener: () => void) => listeners.add(listener), removeEventListener: remove }));
    const view = render(<Probe />);
    expect(screen.getByRole("status")).toHaveTextContent("false");
    act(() => { matches = true; for (const listener of listeners) listener(); });
    expect(screen.getByRole("status")).toHaveTextContent("true");
    view.unmount();
    expect(remove).toHaveBeenCalled();
    expect(listeners.size).toBe(0);
  });
});
