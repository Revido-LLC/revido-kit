// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Sidebar, SidebarContent, SidebarGroup, SidebarItem, SidebarProvider, SidebarSection } from "../sidebar/sidebar";
import { AppFrame } from "./app-frame";

afterEach(cleanup);

const nav = (
  <Sidebar aria-label="Main">
    <SidebarContent>
      <SidebarGroup label="Work">
        <SidebarItem href="#orders" icon={<span />} isActive>Orders</SidebarItem>
        <SidebarSection icon={<span />} label="Setup"><SidebarItem href="#team">Team</SidebarItem></SidebarSection>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
);
const frame = (collapsed = false) => (
  <SidebarProvider defaultCollapsed={collapsed}><AppFrame sidebar={nav}><h1>Orders</h1></AppFrame></SidebarProvider>
);
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;

describe("AppFrame", () => {
  it("puts the content in one main landmark beside the navigation", () => {
    render(frame());
    const main = screen.getByRole("main");
    expect(main).toBe(slot("app-frame-content"));
    expect(main).toContainElement(screen.getByRole("heading", { name: "Orders" }));
    expect(main).not.toContainElement(slot("sidebar"));
    // Reading order and Tab order: navigation first, in both directions.
    expect(slot("sidebar").compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("forwards the ref, id and scroll handler to the scrolling content, for skip links and scroll restoration", () => {
    const onScroll = vi.fn();
    const ref = { current: null as HTMLElement | null };
    render(<AppFrame contentRef={ref} contentProps={{ id: "content", tabIndex: -1, onScroll }}>Body</AppFrame>);
    expect(ref.current).toBe(screen.getByRole("main"));
    expect(ref.current).toHaveAttribute("id", "content");
    fireEvent.scroll(ref.current!);
    expect(onScroll).toHaveBeenCalledOnce();
  });

  it("can be embedded in a page that already has a main landmark", () => {
    render(<AppFrame contentAs="div">Body</AppFrame>);
    expect(screen.queryByRole("main")).toBeNull();
    expect(slot("app-frame-content").tagName).toBe("DIV");
  });

  it("insets only from md up, on the logical outer side, and never beside the navigation", () => {
    render(<div dir="rtl">{frame()}</div>);
    const inset = slot("app-frame-content").parentElement!.className.split(" ");
    expect(inset).toEqual(expect.arrayContaining(["md:py-(--frame-inset)", "md:pe-(--frame-inset)"]));
    expect(inset.filter((name) => /\bp[sxlr]?-/.test(name))).toEqual([]);
    // Corners, ring and shadow start at md too, so a phone always gets the full width.
    const sheet = slot("app-frame-content").className.split(" ");
    expect(sheet).toEqual(expect.arrayContaining(["md:rounded-frame", "md:shadow-frame"]));
    expect(sheet.filter((name) => /^(rounded|shadow)/.test(name))).toEqual([]);
  });

  it("insets the starting side as well when there is no navigation", () => {
    render(<AppFrame>Body</AppFrame>);
    expect(slot("app-frame-content").parentElement).toHaveClass("md:ps-(--frame-inset)");
  });

  it("does not create a stacking context, so a peeking sidebar and in-place overlays stay above the content", () => {
    render(frame(true));
    fireEvent.click(screen.getByRole("button", { name: "Setup" }));
    expect(slot("sidebar-panel")).toHaveClass("z-modal");
    for (const element of [slot("app-frame"), slot("app-frame-content"), slot("app-frame-content").parentElement!]) {
      expect(element.className).not.toMatch(/(^|\s)(md:)?(isolate|z-|transform|filter|will-change)/);
    }
  });
});
