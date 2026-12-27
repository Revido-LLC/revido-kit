// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { observeResize, useResizeObserver, type UseResizeObserverOptions } from "./use-resize-observer";

class FakeObserver {
  static all: FakeObserver[] = [];
  targets: Element[] = [];
  isStopped = false;
  constructor(private callback: ResizeObserverCallback) { FakeObserver.all.push(this); }
  observe(element: Element) { this.targets.push(element); }
  disconnect() { this.isStopped = true; }
  resize(width: number) { this.callback([{ contentRect: { width } } as ResizeObserverEntry], this as unknown as ResizeObserver); }
}
beforeEach(() => { FakeObserver.all = []; vi.stubGlobal("ResizeObserver", FakeObserver); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function Box({ onResize, dep, isMissing = false, options }: { onResize: (id: string, widths: number[]) => void; dep?: string; isMissing?: boolean; options?: UseResizeObserverOptions<HTMLDivElement> }) {
  const ref = useRef<HTMLDivElement>(null);
  useResizeObserver(ref, (element, entries) => onResize(element.id, entries.map((entry) => entry.contentRect.width)), [dep], options);
  return isMissing ? null : <div ref={ref} id="box"><i /><b /></div>;
}

describe("useResizeObserver", () => {
  it("passes the element and the entries, and stops when it unmounts", () => {
    const onResize = vi.fn();
    const view = render(<Box onResize={onResize} />);
    expect(onResize).not.toHaveBeenCalled();
    act(() => FakeObserver.all[0]!.resize(320));
    expect(onResize).toHaveBeenCalledExactlyOnceWith("box", [320]);
    view.unmount();
    expect(FakeObserver.all.map((observer) => observer.isStopped)).toEqual([true]);
  });

  it("starts again only when a dependency changes", () => {
    const view = render(<Box onResize={vi.fn()} dep="a" />);
    view.rerender(<Box onResize={vi.fn()} dep="a" />);
    expect(FakeObserver.all).toHaveLength(1);
    view.rerender(<Box onResize={vi.fn()} dep="b" />);
    expect(FakeObserver.all.map((observer) => observer.isStopped)).toEqual([true, false]);
  });

  it("watches other elements too", () => {
    render(<Box onResize={vi.fn()} options={{ also: (element) => element.children }} />);
    expect(FakeObserver.all[0]!.targets.map((element) => element.localName)).toEqual(["div", "i", "b"]);
  });

  it("measures at once when asked, also in a browser without ResizeObserver", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const onResize = vi.fn();
    render(<Box onResize={onResize} options={{ measuresFirst: true }} />);
    expect(onResize).toHaveBeenCalledExactlyOnceWith("box", []);
  });

  it("does nothing without an element", () => {
    const onResize = vi.fn();
    render(<Box onResize={onResize} isMissing options={{ measuresFirst: true }} />);
    expect(onResize).not.toHaveBeenCalled();
    expect(FakeObserver.all).toEqual([]);
  });
});

describe("observeResize", () => {
  it("skips missing elements and returns the way to stop", () => {
    const element = document.createElement("p");
    const stop = observeResize([null, element, undefined], vi.fn());
    expect(FakeObserver.all[0]!.targets).toEqual([element]);
    stop();
    expect(FakeObserver.all[0]!.isStopped).toBe(true);
  });

  it("is harmless in a browser without ResizeObserver", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    expect(() => observeResize([document.body], vi.fn())()).not.toThrow();
  });
});
