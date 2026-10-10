// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { ResizableGroup, ResizableHandle, ResizablePanel } from "./resizable";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
afterEach(cleanup);

describe("Resizable", () => {
  it("renders panels and a focusable separator handle", () => {
    render(
      <ResizableGroup id="split" className="h-96">
        <ResizablePanel id="list" defaultSize="40%">
          List
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel id="detail">Detail</ResizablePanel>
      </ResizableGroup>,
    );
    expect(screen.getByText("List")).toBeInTheDocument();
    const handle = screen.getByRole("separator");
    expect(handle).toHaveAttribute("tabindex", "0");
    expect(handle).toHaveAttribute("data-slot", "resizable-handle");
    expect(handle.className).toContain("bg-border");
    expect(handle.className).toContain("data-[separator=hover]:bg-border-strong");
    expect(handle.className).toContain("focus-visible:ring-3");
  });

  it("orients the handle across a vertical group", () => {
    render(
      <ResizableGroup id="stack" orientation="vertical">
        <ResizablePanel id="top">Top</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel id="bottom">Bottom</ResizablePanel>
      </ResizableGroup>,
    );
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
    expect(document.querySelector('[data-slot="resizable-group"]')).not.toBeNull();
  });
});
