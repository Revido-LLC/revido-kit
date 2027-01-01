// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ResizableGroup, ResizableHandle, ResizablePanel } from "./resizable";

afterEach(cleanup);

describe("Resizable", () => {
  it("renders panels and a focusable separator handle", () => {
    render(
      <ResizableGroup id="split" className="h-(--size-step-96)">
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
    expect(handle.className).toContain("focus-visible:ring-2");
    expect(handle.className).toContain("cursor-col-resize");
    expect(handle.className).toContain("before:rounded-pill");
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

  it("has a large grip without a line on request", () => {
    const split = (variant?: "grip") => <ResizableGroup><ResizablePanel id="a">A</ResizablePanel><ResizableHandle variant={variant} /><ResizablePanel id="b">B</ResizablePanel></ResizableGroup>;
    const { rerender } = render(split());
    expect(screen.getByRole("separator")).toHaveAttribute("data-variant", "line");
    rerender(split("grip"));
    const handle = screen.getByRole("separator");
    expect(handle).toHaveAttribute("data-variant", "grip");
    expect(handle).not.toHaveClass("bg-border");
  });
});
