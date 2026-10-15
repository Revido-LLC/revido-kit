// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Peek, PeekBody, PeekTitle, peekWidthFromCookie } from "./peek";

afterEach(cleanup);

describe("Peek", () => {
  it("renders when open and closes on Escape from inside", () => {
    const onOpenChange = vi.fn();
    render(
      <Peek isOpen onOpenChange={onOpenChange} aria-label="Record">
        <PeekTitle>Alpha</PeekTitle>
        <PeekBody>Details</PeekBody>
      </Peek>,
    );
    expect(screen.getByRole("dialog", { name: "Record" })).toBeTruthy();
    const dialog = screen.getByRole("dialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("expands on Enter, but leaves Enter on a link to the link", () => {
    render(
      <Peek isOpen aria-label="Record">
        <PeekBody>
          <p tabIndex={-1}>Details</p>
          <a href="#pr">Pull request</a>
        </PeekBody>
      </Peek>,
    );
    fireEvent.keyDown(screen.getByRole("link", { name: "Pull request" }), { key: "Enter" });
    expect(screen.getByRole("separator", { name: "Resize peek" })).toBeTruthy();
    fireEvent.keyDown(screen.getByText("Details"), { key: "Enter" });
    expect(screen.queryByRole("separator", { name: "Resize peek" })).toBeNull();
  });

  it("exposes a resize handle when not expanded", () => {
    render(
      <Peek isOpen aria-label="Record">
        <PeekBody>Details</PeekBody>
      </Peek>,
    );
    expect(screen.getByRole("separator", { name: "Resize peek" })).toBeTruthy();
  });
});

describe("peekWidthFromCookie", () => {
  it("parses a width from a cookie header", () => {
    expect(peekWidthFromCookie("revido-peek-width=560; other=1", "revido-peek-width")).toBe(560);
    expect(peekWidthFromCookie(undefined, "revido-peek-width", 480)).toBe(480);
  });
});
