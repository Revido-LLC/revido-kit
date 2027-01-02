// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Dialog, DialogTitle } from "../components/dialog/dialog";
import { ResponsivePanel } from "../components/responsive-panel/responsive-panel";
import { Sheet } from "../components/sheet/sheet";
import { PageContent, PageInset } from "../components/page";
import { useIsAtLeast } from "../lib/viewport-scope";
import { createKitThemeSnapshot } from "../tokens/theme-snapshot";
import { KitThemeScope } from "./kit-theme-scope";
import { KitViewportScope } from "./kit-viewport-scope";

let width = 400;
let resize: () => void = () => {};
const Size = () => <output>{useIsAtLeast(48) ? "wide" : "narrow"}</output>;

beforeEach(() => {
  width = 400;
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => width);
  vi.stubGlobal("ResizeObserver", class { constructor(report: ResizeObserverCallback) { resize = () => report([], this as never); } observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query === "(min-width: 48rem)", media: query, addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("KitViewportScope", () => {
  it("answers with the width of the region, and without a scope with that of the window", () => {
    const { rerender } = render(<Size />);
    expect(screen.getByRole("status")).toHaveTextContent("wide");
    rerender(<KitViewportScope key="scope"><Size /></KitViewportScope>);
    expect(screen.getByRole("status")).toHaveTextContent("narrow");
    width = 900;
    act(() => resize());
    expect(screen.getByRole("status")).toHaveTextContent("wide");
  });

  it("leaves the padding of the region out, as a container query does", () => {
    width = 780;
    render(<div><style>{".inset { padding-inline-start: 20px; padding-inline-end: 20px }"}</style><KitViewportScope className="inset"><Size /></KitViewportScope></div>);
    expect(screen.getByRole("status")).toHaveTextContent("narrow");
  });

  it("gives a dialog inside it the window again", () => {
    render(<KitViewportScope><Dialog isOpen onOpenChange={() => {}}><DialogTitle>Title</DialogTitle><Size /></Dialog></KitViewportScope>);
    expect(screen.getByRole("status")).toHaveTextContent("wide");
  });

  it("renders on the server as the narrow layout", () => {
    expect(renderToString(<KitViewportScope><Size /></KitViewportScope>)).toContain("narrow");
  });

  it("changes no class of the page parts outside a scope, so classes of an app still replace them", () => {
    const { container, rerender } = render(<><PageContent>a</PageContent><PageInset className="md:px-0">b</PageInset></>);
    expect(container.querySelector("[data-slot=page-content]")).toHaveClass("p-4", "md:p-6");
    expect(container.querySelector("[data-slot=page-inset]")).not.toHaveClass("md:px-6");
    rerender(<KitViewportScope><PageContent>a</PageContent></KitViewportScope>);
    expect(container.querySelector("[data-slot=page-content]")).toHaveClass("p-4", "at-md:p-6");
    expect(container.querySelector("[data-slot=page-content]")).not.toHaveClass("md:p-6");
  });

  it("keeps a sheet, its content and a narrow panel in the region", () => {
    const parts = <><Sheet defaultOpen aria-label="Details"><Size /></Sheet><ResponsivePanel label="Panel">Text</ResponsivePanel></>;
    const { container, unmount } = render(<KitViewportScope>{parts}</KitViewportScope>);
    const scope = container.querySelector("[data-slot=kit-viewport-scope]")!;
    expect(scope).toContainElement(screen.getByRole("dialog", { name: "Details" }));
    expect(screen.getByText("narrow")).toBeInTheDocument();
    expect(scope.querySelector("[data-slot=responsive-panel]")).toHaveAttribute("data-modal", "true");
    unmount();
    const outside = render(parts);
    expect(outside.container).not.toContainElement(screen.getByRole("dialog", { name: "Details" }));
    expect(screen.getByText("wide")).toBeInTheDocument();
    expect(outside.container.querySelector("[data-slot=responsive-panel]")).not.toHaveAttribute("data-modal");
  });

  it("takes the theme around a sheet with it", () => {
    render(<KitViewportScope><KitThemeScope theme={createKitThemeSnapshot(undefined, "dark")}><Sheet defaultOpen aria-label="Details">Text</Sheet></KitThemeScope></KitViewportScope>);
    expect(screen.getByRole("dialog", { name: "Details" }).closest("[data-slot=kit-theme-portals]")).not.toBeNull();
  });
});
