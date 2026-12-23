// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../providers/kit-provider";
import { installFakeGoogleMaps } from "./__fixtures__/fake-google-maps";
import { resetGoogleMapsLoader } from "./google-loader";
import { MapPinPicker } from "./map-pin-picker";
import { MapProvider, useMapStatus } from "./map-provider";
import { MapSplit } from "./map-split";
import { MapView } from "./map-view";

const scripts = () => [...document.querySelectorAll<HTMLScriptElement>('script[src*="maps.googleapis.com"]')];
type Host = Window & { __revidoKitMapsReady?: () => void; gm_authFailure?: () => void };

function Status() {
  const { status, retry } = useMapStatus();
  return <button onClick={retry}>{status}</button>;
}
const tree = (apiKey: string | undefined = "test-key", locale = "nl-NL") => (
  <KitProvider locale={locale} motion={false}><MapProvider apiKey={apiKey} mapId="test"><Status /></MapProvider></KitProvider>
);
const status = () => screen.getByRole("button").textContent;
const fail = () => act(async () => { scripts().at(-1)!.dispatchEvent(new Event("error")); });
function setOnline(isOnline: boolean) {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(isOnline);
  return act(async () => { window.dispatchEvent(new Event(isOnline ? "online" : "offline")); });
}

let undo: (() => void)[] = [];
/** What Google's script does once it has arrived. */
const arrive = () => act(async () => {
  undo.push(installFakeGoogleMaps());
  (window as Host).__revidoKitMapsReady!();
});

beforeEach(() => { undo = []; });
afterEach(() => {
  cleanup();
  for (const restore of undo) restore();
  for (const script of scripts()) script.remove();
  delete (window as Host).gm_authFailure;
  delete (window as Host).__revidoKitMapsReady;
  resetGoogleMapsLoader();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("MapProvider", () => {
  it.each([undefined, ""])("requests nothing without a key (%j)", (apiKey) => {
    render(<KitProvider motion={false}><MapProvider apiKey={apiKey} mapId="test"><Status /></MapProvider></KitProvider>);
    expect(status()).toBe("missing-key");
    fireEvent.click(screen.getByRole("button"));
    expect(document.querySelectorAll("script")).toHaveLength(0);
  });

  it("loads nothing until something needs a map", () => {
    render(<MapProvider apiKey="test-key" mapId="test">Page</MapProvider>);
    expect(scripts()).toHaveLength(0);
  });

  it("loads once for the whole page, in the Kit's language", async () => {
    render(<KitProvider locale="nl-NL" motion={false}><MapProvider apiKey="test-key" mapId="test"><Status /><Status /></MapProvider></KitProvider>);
    expect(scripts()).toHaveLength(1);
    const query = new URL(scripts()[0]!.src).searchParams;
    expect(query.get("key")).toBe("test-key");
    expect(query.get("language")).toBe("nl-NL");
    expect(screen.getAllByText("loading")).toHaveLength(2);
    await arrive();
    expect(screen.getAllByText("ready")).toHaveLength(2);
  });

  it("uses Google Maps that the page already has", async () => {
    undo.push(installFakeGoogleMaps());
    render(tree());
    await act(async () => {});
    expect(status()).toBe("ready");
    expect(scripts()).toHaveLength(0);
  });

  it("says it failed after a script error, and loads again on retry", async () => {
    render(tree());
    await fail();
    expect(status()).toBe("failed");
    expect(scripts()).toHaveLength(0);
    fireEvent.click(screen.getByRole("button"));
    expect(status()).toBe("loading");
    expect(scripts()).toHaveLength(1);
    await arrive();
    expect(status()).toBe("ready");
  });

  it("gives up after 20 seconds without an answer", async () => {
    vi.useFakeTimers();
    render(tree());
    await act(() => vi.advanceTimersByTimeAsync(19_999));
    expect(status()).toBe("loading");
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(status()).toBe("failed");
  });

  it("also gives up when the script arrived but the map code behind it never does", async () => {
    vi.useFakeTimers();
    render(tree());
    undo.push(installFakeGoogleMaps());
    const maps = window.google.maps, importLibrary = maps.importLibrary;
    maps.importLibrary = (() => new Promise(() => {})) as unknown as typeof importLibrary;
    await act(async () => (window as Host).__revidoKitMapsReady!());
    expect(status()).toBe("loading");
    await act(() => vi.advanceTimersByTimeAsync(20_000));
    expect(status()).toBe("failed");
    maps.importLibrary = importLibrary;
    await act(async () => { fireEvent.click(screen.getByRole("button")); });
    expect(status()).toBe("ready");
  });

  it("warns about a second key only when the first one is really in use", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { rerender } = render(tree("first-key"));
    await fail();
    rerender(tree("second-key"));
    expect(new URL(scripts()[0]!.src).searchParams.get("key")).toBe("second-key");
    expect(warn).not.toHaveBeenCalled();
    await arrive();
    rerender(tree("third-key"));
    expect(warn).toHaveBeenCalledTimes(1);
    expect(scripts()).toHaveLength(1);
  });

  it("waits while offline and loads by itself when the connection returns", async () => {
    await setOnline(false);
    render(tree());
    expect(status()).toBe("offline");
    expect(scripts()).toHaveLength(0);
    await setOnline(true);
    expect(status()).toBe("loading");
    expect(scripts()).toHaveLength(1);
    await arrive();
    expect(status()).toBe("ready");
    // A map that is there keeps working without a connection.
    await setOnline(false);
    expect(status()).toBe("ready");
  });

  it("loads again by itself when it failed because the connection dropped", async () => {
    render(tree());
    await setOnline(false);
    await fail();
    expect(status()).toBe("offline");
    await setOnline(true);
    expect(status()).toBe("loading");
    expect(scripts()).toHaveLength(1);
  });

  it("knows a refused key, also after it was ready, and keeps the page's own handler", async () => {
    const own = vi.fn();
    (window as Host).gm_authFailure = own;
    render(tree());
    await arrive();
    act(() => (window as Host).gm_authFailure!());
    expect(status()).toBe("refused-key");
    expect(own).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button"));
    expect(status()).toBe("refused-key");
    expect(scripts()).toHaveLength(1);
  });

  it("renders on a server, which has no window or document", () => {
    vi.stubGlobal("window", undefined);
    vi.stubGlobal("document", undefined);
    try {
      const html = renderToString(
        <MapProvider apiKey="test-key" mapId="test">
          <MapView label="Stops" defaultCenter={{ lat: 0, lng: 0 }} />
          <MapPinPicker label="Entrance" value={{ lat: 0, lng: 0 }} defaultCenter={{ lat: 0, lng: 0 }} onChange={() => {}} />
        </MapProvider>,
      );
      expect(html.match(/data-status="loading"/g)).toHaveLength(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("takes over the server's page without a mismatch", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = (
      <KitProvider locale="en-US" motion={false}>
        <MapProvider apiKey="test-key" mapId="test">
          <MapView label="Stops" defaultCenter={{ lat: 0, lng: 0 }} />
          <MapPinPicker label="Entrance" value={null} defaultCenter={{ lat: 0, lng: 0 }} onChange={() => {}} />
          <MapSplit list="List" map={<MapView label="Route" defaultCenter={{ lat: 0, lng: 0 }} />} listLabel="Stops" mapLabel="Map" />
        </MapProvider>
      </KitProvider>
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(app);
    document.body.append(container);
    // Also when the visitor turns out to have no connection, which the server cannot know.
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const { unmount } = render(app, { container, hydrate: true });
    await act(async () => {});
    expect(container.querySelectorAll('[data-status="offline"]')).toHaveLength(3);
    expect(error).not.toHaveBeenCalled();
    unmount();
    container.remove();
  });

  it("keeps the focus at the map when Retry goes away", async () => {
    render(<KitProvider locale="en-US" motion={false}><MapProvider apiKey="test-key" mapId="test"><MapView label="Stops" defaultCenter={{ lat: 0, lng: 0 }} /></MapProvider></KitProvider>);
    await fail();
    const retry = screen.getByRole("button", { name: "Retry" });
    act(() => retry.focus());
    fireEvent.click(retry);
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
    expect(screen.getByRole("region", { name: "Stops" })).toHaveFocus();
  });

  it("needs a provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Status />)).toThrow("<MapProvider>");
  });
});
