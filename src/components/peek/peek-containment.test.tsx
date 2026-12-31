// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { inertCoveredControls, inertEverythingElse, reachablePageControls, releaseInert } from "./peek-containment";

afterEach(() => {
  Reflect.deleteProperty(document, "elementFromPoint");
  vi.restoreAllMocks();
  cleanup();
});

const panelGeometry = {
  offsetLeft: { value: 500 },
  offsetTop: { value: 8 },
  offsetWidth: { value: 500 },
  offsetHeight: { value: 700 },
};

describe("full-width Peek containment", () => {
  it.each(["beside the app", "inside the app"])("leaves a toast usable %s, and nothing else", (place) => {
    const toast = <section data-react-aria-top-layer aria-label="Notifications"><button type="button">Undo</button></section>;
    const app = render(<><header><button type="button">Menu</button></header><div><main><button type="button">Row</button></main>{place === "inside the app" ? toast : null}</div></>);
    if (place === "beside the app") render(toast, { container: document.body.appendChild(document.createElement("div")) });
    const panel = document.body.appendChild(document.createElement("aside"));
    const pageRoots = new Set(Array.from(document.body.children).filter((child) => child !== panel));
    const made = new Set<Element>();

    inertEverythingElse(panel, made, pageRoots);

    const isInert = (name: string) => screen.getByRole("button", { name, hidden: true }).closest("[inert]") !== null;
    expect([isInert("Menu"), isInert("Row"), isInert("Undo")]).toEqual([true, true, false]);
    releaseInert(made);
    expect(document.querySelector("[inert]")).toBeNull();
    app.unmount();
    panel.remove();
  });

  it("frees a toast layer that arrives while the Peek is open, and covers what the page adds beside it", () => {
    const { container, rerender } = render(<div><button type="button">Row</button></div>);
    const panel = document.body.appendChild(document.createElement("aside"));
    const pageRoots = new Set<Element>([container]);
    const made = new Set<Element>();
    inertEverythingElse(panel, made, pageRoots);
    expect(container).toHaveAttribute("inert");
    rerender(<div><button type="button">Row</button><button type="button">New row</button><section data-react-aria-top-layer><button type="button">Undo</button></section></div>);
    inertEverythingElse(panel, made, pageRoots);
    expect(["Row", "New row", "Undo"].map((name) => screen.getByRole("button", { name, hidden: true }).closest("[inert]") !== null)).toEqual([true, true, false]);
    panel.remove();
  });
});

describe("partial Peek containment", () => {
  it("keeps a vertically offscreen control out of the tab order if focusing it would scroll it beneath the Peek", () => {
    const { container } = render(
      <div style={{ overflowY: "auto" }}>
        <button type="button">Visible above Peek</button>
        <button type="button">Behind Peek</button>
        <button type="button">Below viewport behind Peek</button>
        <button type="button">Above viewport behind Peek</button>
        <button type="button">Clipped below Peek</button>
        <button type="button">Below viewport left of Peek</button>
        <aside data-testid="peek" />
      </div>,
    );
    const panel = screen.getByTestId("peek");
    Object.defineProperties(panel, panelGeometry);
    const above = screen.getByRole("button", { name: "Visible above Peek" });
    const covered = screen.getByRole("button", { name: "Behind Peek" });
    const belowCovered = screen.getByRole("button", { name: "Below viewport behind Peek" });
    const aboveCovered = screen.getByRole("button", { name: "Above viewport behind Peek" });
    const clipped = screen.getByRole("button", { name: "Clipped below Peek" });
    const belowClear = screen.getByRole("button", { name: "Below viewport left of Peek" });
    vi.spyOn(above, "getBoundingClientRect").mockReturnValue(new DOMRect(750, 0, 50, 6));
    vi.spyOn(covered, "getBoundingClientRect").mockReturnValue(new DOMRect(750, 500, 60, 24));
    vi.spyOn(belowCovered, "getBoundingClientRect").mockReturnValue(new DOMRect(750, window.innerHeight + 100, 60, 24));
    vi.spyOn(aboveCovered, "getBoundingClientRect").mockReturnValue(new DOMRect(750, -120, 60, 24));
    vi.spyOn(clipped, "getBoundingClientRect").mockReturnValue(new DOMRect(750, window.innerHeight - 18, 60, 24));
    vi.spyOn(belowClear, "getBoundingClientRect").mockReturnValue(new DOMRect(120, window.innerHeight + 100, 60, 24));
    const hit = vi.fn((_x: number, y: number) => y === 3 ? above : null);
    Object.defineProperty(document, "elementFromPoint", { configurable: true, value: hit });
    const pageRoots = new Set([container]);
    const madeInert = new Set<Element>();

    inertCoveredControls(panel, madeInert, pageRoots);

    expect(reachablePageControls(panel, pageRoots)).toEqual([above, belowClear]);
    expect(madeInert).toEqual(new Set([covered, belowCovered, aboveCovered, clipped]));

    // The control can become visible in the inset after a containing scroller moves.
    hit.mockImplementation((_x, y) => y === 3 ? above : clipped.hasAttribute("inert") ? null : clipped);
    inertCoveredControls(panel, madeInert, pageRoots);

    expect(reachablePageControls(panel, pageRoots)).toEqual([above, clipped, belowClear]);
    releaseInert(madeInert);
    expect(reachablePageControls(panel, pageRoots)).toEqual([above, covered, belowCovered, aboveCovered, clipped, belowClear]);
  });
});
