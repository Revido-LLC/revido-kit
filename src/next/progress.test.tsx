// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ pathname: "/dash", search: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(nav.search),
}));

import type { ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { Dialog } from "../components/dialog/dialog";
import { Peek } from "../components/peek/peek";
import { Sheet } from "../components/sheet/sheet";
import { KitProvider } from "../providers/kit-provider";
import { NextTopProgressBar } from "./progress";

beforeEach(() => {
  vi.useFakeTimers();
  nav.pathname = "/dash";
  nav.search = "";
  window.history.replaceState(null, "", "/dash");
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function App() {
  return (
    <>
      <NextTopProgressBar />
      <a href="/dash/projects" onClick={(event) => event.preventDefault()}>
        Projects
      </a>
      <a href="#section" onClick={(event) => event.preventDefault()}>
        Section
      </a>
      <a href="https://example.com" onClick={(event) => event.preventDefault()}>
        External
      </a>
      <a href="/dash/leads" target="_blank" onClick={(event) => event.preventDefault()}>
        New tab
      </a>
    </>
  );
}

const bar = () => screen.queryByRole("progressbar");

/** Steps through the bar's chained finish → fade → reset timers. */
function settle() {
  for (let step = 0; step < 5; step++) act(() => vi.advanceTimersByTime(300));
}

describe("NextTopProgressBar", () => {
  it("starts on an in-app link click and finishes when the pathname changes", () => {
    const { rerender } = render(<App />);
    fireEvent.click(screen.getByText("Projects"));
    act(() => vi.advanceTimersByTime(200));
    expect(bar()).not.toBeNull();

    nav.pathname = "/dash/projects";
    rerender(<App />);
    settle();
    expect(bar()).toBeNull();
  });

  it("ignores hash links, external links, new-tab and modified clicks", () => {
    render(<App />);
    fireEvent.click(screen.getByText("Section"));
    fireEvent.click(screen.getByText("External"));
    fireEvent.click(screen.getByText("New tab"));
    fireEvent.click(screen.getByText("Projects"), { metaKey: true });
    act(() => vi.advanceTimersByTime(500));
    expect(bar()).toBeNull();
  });

  it("ignores in-app links inside a no-progress demo area", () => {
    render(
      <>
        <NextTopProgressBar />
        <div data-no-progress>
          <a href="/elsewhere" onClick={(event) => event.preventDefault()}>Demo link</a>
        </div>
        <a href="/elsewhere" onClick={(event) => event.preventDefault()}>Page link</a>
      </>,
    );
    fireEvent.click(screen.getByText("Demo link"));
    act(() => vi.advanceTimersByTime(200));
    expect(bar()).toBeNull();

    fireEvent.click(screen.getByText("Page link"));
    act(() => vi.advanceTimersByTime(200));
    expect(bar()).not.toBeNull();
  });

  it("gives up when the URL never changes", () => {
    render(<App />);
    fireEvent.click(screen.getByText("Projects"));
    act(() => vi.advanceTimersByTime(500));
    expect(bar()).not.toBeNull();
    act(() => vi.advanceTimersByTime(10_000));
    settle();
    expect(bar()).toBeNull();
  });
});

describe("NextTopProgressBar behind an overlay that is open on page load", () => {
  // The bar sits in a Suspense boundary, which React hydrates after the rest of the page. An overlay makes
  // the page behind it inert before that, so the server HTML must hold no bar element to put `inert` on.
  it.each<[string, ReactNode]>([
    ["full-width Peek", <Peek key="peek" isOpen onOpenChange={() => {}} aria-label="Record">Details</Peek>],
    ["Sheet", <Sheet key="sheet" isOpen onOpenChange={() => {}} aria-label="Record">Details</Sheet>],
    ["Dialog", <Dialog key="dialog" isOpen onOpenChange={() => {}} aria-label="Record">Details</Dialog>],
  ])("hydrates without a warning behind a %s, and the page is inert as soon as it opens", async (_name, overlay) => {
    vi.useRealTimers();
    // jsdom has no layout: report every box as wide as the viewport, which makes the Peek full width.
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(window.innerWidth);
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const recoverable = vi.fn();
    const page = (
      <KitProvider locale="en">
        <NextTopProgressBar />
        <main><button type="button">Page</button></main>
        {overlay}
      </KitProvider>
    );
    document.body.innerHTML = renderToString(page);
    // Record whether the page was inert (React Aria falls back to aria-hidden, jsdom has no `inert`) in the same task in which the overlay appeared.
    const reachable: boolean[] = [];
    const observer = new MutationObserver(() => {
      if (document.querySelector('[role="dialog"]')) reachable.push(!document.querySelector("main button")!.closest('[inert], [aria-hidden="true"]'));
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    const root = hydrateRoot(document.body, page, { onRecoverableError: recoverable });
    try {
      await vi.waitFor(() => expect(document.querySelector(".z-toast")).not.toBeNull());
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(errors.mock.calls.map(([message]) => String(message).split("\n")[0])).toEqual([]);
      expect(recoverable).not.toHaveBeenCalled();
      expect(reachable.length).toBeGreaterThan(0);
      expect(reachable).not.toContain(true);
    } finally {
      observer.disconnect();
      root.unmount();
      document.body.innerHTML = "";
      vi.restoreAllMocks();
    }
  });
});
