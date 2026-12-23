// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useEffect, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../providers/kit-provider";
import { FakeMap, installFakeGoogleMaps } from "./__fixtures__/fake-google-maps";
import { resetGoogleMapsLoader } from "./google-loader";
import { resetMapPool } from "./map-pool";
import { MapSplit, type MapSplitProps } from "./map-split";
import { examples } from "./map-split.examples";

/** The examples show the state without a key. These tests give them one; the stand-in answers instead of Google. */
vi.mock("./map-provider", async (load) => {
  const real = await load<typeof import("./map-provider")>();
  return { ...real, MapProvider: (props: Parameters<typeof real.MapProvider>[0]) => <real.MapProvider {...props} apiKey="test" /> };
});

/** jsdom has no layout, so the test plays the browser: it says how high the list is and reports each change. */
let resize: (() => void)[] = [];
beforeEach(() => {
  resize = [];
  vi.stubGlobal("ResizeObserver", class {
    constructor(private readonly run: () => void) {}
    observe(element: Element) { if (element.matches('[data-slot="map-split-list"]')) resize.push(this.run); }
    unobserve() {}
    disconnect() { resize = resize.filter((run) => run !== this.run); }
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const props: MapSplitProps = { list: <input aria-label="Note" />, map: <p>Map content</p>, listLabel: "Stops", mapLabel: "Route map" };
const listSide = () => screen.getByRole("region", { name: "Stops" });
const mapSide = () => screen.getByRole("region", { name: "Route map" });
const choice = (name: string) => screen.getByRole("radio", { name });

function setListHeight(height: number) {
  Object.defineProperty(listSide(), "clientHeight", { configurable: true, value: height });
  act(() => { for (const run of resize) run(); });
}
function scrollList(top: number) {
  listSide().scrollTop = top;
  fireEvent.scroll(listSide());
}

describe("MapSplit", () => {
  it("starts with the list and shows the other side when someone switches", () => {
    const onViewChange = vi.fn();
    render(<MapSplit {...props} onViewChange={onViewChange} />);
    expect(screen.getByRole("radiogroup", { name: "List or map" })).toBeVisible();
    expect(choice("Stops")).toBeChecked();
    // Only small screens hide a side: from lg on, both are always there.
    expect(listSide()).not.toHaveClass("max-lg:hidden");
    expect(mapSide()).toHaveClass("max-lg:hidden");

    fireEvent.click(choice("Route map"));
    expect(onViewChange).toHaveBeenCalledExactlyOnceWith("map");
    expect(choice("Route map")).toBeChecked();
    expect(listSide()).toHaveClass("max-lg:hidden");
    expect(mapSide()).not.toHaveClass("max-lg:hidden");
  });

  it("follows `view` and changes nothing by itself while it is controlled", () => {
    const onViewChange = vi.fn();
    const { rerender } = render(<MapSplit {...props} view="map" onViewChange={onViewChange} />);
    expect(listSide()).toHaveClass("max-lg:hidden");
    fireEvent.click(choice("Stops"));
    expect(onViewChange).toHaveBeenCalledExactlyOnceWith("list");
    expect(listSide()).toHaveClass("max-lg:hidden");
    rerender(<MapSplit {...props} view="list" onViewChange={onViewChange} />);
    expect(listSide()).not.toHaveClass("max-lg:hidden");
  });

  it("keeps both sides mounted, so nothing typed or drawn is lost", () => {
    render(<MapSplit {...props} />);
    const note = screen.getByRole("textbox", { name: "Note" });
    const drawn = screen.getByText("Map content");
    fireEvent.change(note, { target: { value: "Ring twice" } });
    fireEvent.click(choice("Route map"));
    fireEvent.click(choice("Stops"));
    expect(screen.getByRole("textbox", { name: "Note" })).toBe(note);
    expect(note).toHaveValue("Ring twice");
    expect(screen.getByText("Map content")).toBe(drawn);
  });

  it("puts the list back where it was, also when the browser forgot", () => {
    render(<MapSplit {...props} />);
    setListHeight(400);
    scrollList(240);
    fireEvent.click(choice("Route map"));
    // A side without a box loses its scroll position, and some browsers report that as a scroll.
    Object.defineProperty(listSide(), "clientHeight", { configurable: true, value: 0 });
    scrollList(0);
    setListHeight(0);
    fireEvent.click(choice("Stops"));
    Object.defineProperty(listSide(), "clientHeight", { configurable: true, value: 400 });
    scrollList(0);
    setListHeight(400);
    expect(listSide().scrollTop).toBe(240);
  });

  it("puts the list back when a wider window shows it again without a switch", () => {
    render(<MapSplit {...props} />);
    setListHeight(400);
    scrollList(120);
    fireEvent.click(choice("Route map"));
    setListHeight(0);
    listSide().scrollTop = 0;
    setListHeight(500);
    expect(listSide().scrollTop).toBe(120);
  });

  it.each([900, 0])("lets the app scroll the list to %i itself when it opens it", (top) => {
    const showRow = () => { listSide().scrollTop = top; };
    function Day({ view }: { view: "list" | "map" }) {
      useEffect(() => { if (view === "list") showRow(); }, [view]);
      return <MapSplit {...props} view={view} />;
    }
    const height = vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(400);
    try {
      const { rerender } = render(<Day view="list" />);
      const report = () => act(() => { for (const run of resize) run(); });
      report();
      scrollList(100);
      height.mockReturnValue(0);
      rerender(<Day view="map" />);
      report();
      listSide().scrollTop = 0;
      height.mockReturnValue(400);
      rerender(<Day view="list" />);
      report();
      expect(listSide().scrollTop).toBe(top);
    } finally { height.mockRestore(); }
  });

  it("leaves the scroll position alone while the visible list only changes size", () => {
    render(<MapSplit {...props} />);
    setListHeight(400);
    scrollList(120);
    listSide().scrollTop = 80;
    setListHeight(300);
    expect(listSide().scrollTop).toBe(80);
  });

  it("switches with the arrow keys and Enter, and keeps focus on the switch", () => {
    render(<MapSplit {...props} />);
    act(() => choice("Stops").focus());
    fireEvent.keyDown(choice("Stops"), { key: "ArrowRight" });
    expect(choice("Route map")).toHaveFocus();
    fireEvent.keyDown(choice("Route map"), { key: "Enter" });
    fireEvent.keyUp(choice("Route map"), { key: "Enter" });
    expect(choice("Route map")).toBeChecked();
    expect(choice("Route map")).toHaveFocus();
  });

  it("gives each choice a 48 px target and hides the switch where both sides fit", () => {
    render(<MapSplit {...props} />);
    const group = screen.getByRole("radiogroup");
    expect(group).toHaveClass("[&_[data-slot=segmented-control-option]]:min-h-(--size-step-12)");
    expect(group.parentElement).toHaveClass("lg:hidden");
    expect(choice("Stops").querySelector("svg")).toBeInTheDocument();
    expect(choice("Route map").querySelector("svg")).toBeInTheDocument();
  });

  it("translates the name of the switch", () => {
    render(<KitProvider messages={{ "List or map": "Lijst of kaart" }}><MapSplit {...props} /></KitProvider>);
    expect(screen.getByRole("radiogroup", { name: "Lijst of kaart" })).toBeInTheDocument();
  });

  it("lets a list item open the map", () => {
    function Day() {
      const [view, setView] = useState<"list" | "map">("list");
      return <MapSplit {...props} list={<button onClick={() => setView("map")}>Show on map</button>} view={view} onViewChange={setView} />;
    }
    render(<Day />);
    fireEvent.click(screen.getByRole("button", { name: "Show on map" }));
    expect(choice("Route map")).toBeChecked();
  });

  it.each([["moves focus to the switch when the side that had it is hidden", true], ["leaves focus alone while both sides are shown", false]])("%s", (_name, isSmall) => {
    // jsdom loads no Tailwind; this is the one rule the test needs.
    const style = document.createElement("style");
    style.textContent = isSmall ? ".max-lg\\:hidden { display: none }" : "";
    document.head.append(style);
    try {
      const { rerender } = render(<MapSplit {...props} view="list" />);
      const note = screen.getByRole("textbox", { name: "Note" });
      act(() => note.focus());
      rerender(<MapSplit {...props} view="map" />);
      expect(isSmall ? choice("Route map") : note).toHaveFocus();
    } finally { style.remove(); }
  });
});

describe("MapSplit examples", () => {
  let uninstall: () => void;
  beforeEach(() => {
    uninstall = installFakeGoogleMaps();
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(400);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    resetMapPool();
    resetGoogleMapsLoader();
    uninstall();
  });

  it("renumbers the rows and the markers when a stop moves", async () => {
    render(examples.find(({ name }) => name === "Reorder a delivery day")!.render());
    expect(await screen.findByRole("img", { name: "1. Harbour Lane 12", hidden: true }, { timeout: 10_000 })).toBeInTheDocument();
    expect(FakeMap.created[0]!.markers.size).toBe(18);
    const numbers = () => screen.getAllByRole("row").map((row) => row.querySelector('[data-slot="option-leading"]')?.textContent);
    const inOrder = Array.from({ length: 18 }, (_, index) => String(index + 1));
    expect(numbers()).toEqual(inOrder);

    fireEvent.click(screen.getByRole("button", { name: "Move Harbour Lane 12 down" }));
    expect(await screen.findByRole("img", { name: "2. Harbour Lane 12", hidden: true })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "1. Mill Street 4", hidden: true })).toBeInTheDocument();
    expect(screen.getAllByRole("row")[0]).toHaveTextContent("Mill Street 4");
    expect(numbers()).toEqual(inOrder);
    expect(FakeMap.created).toHaveLength(1);
  });

  it("opens the map with the picked address on small screens", async () => {
    render(examples.find(({ name }) => name === "Open a row on the map")!.render());
    fireEvent.click(screen.getByRole("row", { name: "Mill Street 4" }));
    expect(choice("Map")).toBeChecked();
    expect(await screen.findByRole("button", { name: "Mill Street 4", hidden: true })).toHaveAttribute("aria-pressed", "true");
    // The same address again: it must open the map each time, not only when the choice changes.
    fireEvent.click(choice("Addresses"));
    fireEvent.click(screen.getByRole("row", { name: "Mill Street 4" }));
    expect(choice("Map")).toBeChecked();
  });
});
