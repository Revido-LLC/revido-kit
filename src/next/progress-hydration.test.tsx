// @vitest-environment jsdom
import { act } from "@testing-library/react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Peek, PeekBody, PeekTitle } from "../components/peek/peek";

vi.mock("next/navigation", () => ({
  usePathname: () => "/records",
  useSearchParams: () => new URLSearchParams(),
}));

import { NextTopProgressBar } from "./progress";

let root: Root | undefined;

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

/** A root layout: the page and the progress bar are children of `<body>`. */
function Layout() {
  return (
    <>
      <main>
        <button type="button">Behind the drawer</button>
      </main>
      <Peek isOpen aria-label="Record">
        <PeekTitle>Alpha</PeekTitle>
        <PeekBody>Details</PeekBody>
      </Peek>
      <NextTopProgressBar />
    </>
  );
}

describe("NextTopProgressBar hydration", () => {
  it("hydrates cleanly when a full-width Peek is open on load, with the page inert", async () => {
    // jsdom has no layout: a panel as wide as the viewport is full width, so the Peek is modal.
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(window.innerWidth);
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    document.body.innerHTML = renderToString(<Layout />);

    await act(async () => {
      root = hydrateRoot(document.body, <Layout />);
    });

    expect(document.querySelector("[aria-modal='true']")).not.toBeNull();
    expect(document.querySelector("main")).toHaveAttribute("inert");
    expect(errors.mock.calls.map((call) => call.join(" "))).toEqual([]);
  });
});
