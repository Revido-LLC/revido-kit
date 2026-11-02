// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ pathname: "/dash", search: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(nav.search),
}));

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
