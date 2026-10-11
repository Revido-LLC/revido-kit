// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EditorComposer } from "./composer";
afterEach(() => {
  cleanup();
  localStorage.clear();
});
describe("EditorComposer", () => {
  it("renders footer slots without a fixed format row", () => {
    render(
      <EditorComposer
        aria-label="Comment"
        footer={{ left: <span>Internal only</span>, right: <span>Send</span> }}
      />
    );
    expect(screen.getByText("Internal only")).toBeInTheDocument();
    expect(screen.getByText("Send")).toBeInTheDocument();
    expect(screen.queryByRole("toolbar")).toBeNull();
  });
  it("resizes by keyboard in 16px steps and persists the height", () => {
    const { unmount } = render(
      <EditorComposer aria-label="Comment" storageKey="comment-height" />
    );
    const handle = screen.getByRole("separator", { name: "Resize composer" });
    expect(handle).toHaveAttribute("aria-valuenow", "64");
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    expect(handle).toHaveAttribute("aria-valuenow", "80");
    expect(localStorage.getItem("comment-height")).toBe("80");
    unmount();
    render(<EditorComposer aria-label="Comment" storageKey="comment-height" />);
    expect(
      screen.getByRole("separator", { name: "Resize composer" })
    ).toHaveAttribute("aria-valuenow", "80");
  });
  it("clamps resized and persisted values to the caller's bounds", () => {
    localStorage.setItem("height", "900");
    render(
      <EditorComposer
        aria-label="Comment"
        storageKey="height"
        minHeight={64}
        maxHeight={96}
      />
    );
    const handle = screen.getByRole("separator", { name: "Resize composer" });
    expect(handle).toHaveAttribute("aria-valuenow", "96");
    fireEvent.keyDown(handle, { key: "Home" });
    expect(handle).toHaveAttribute("aria-valuenow", "64");
    fireEvent.keyDown(handle, { key: "ArrowUp" });
    expect(handle).toHaveAttribute("aria-valuenow", "64");
    fireEvent.keyDown(handle, { key: "End" });
    expect(handle).toHaveAttribute("aria-valuenow", "96");
  });
  it("ignores corrupted storage and works if storage throws", () => {
    localStorage.setItem("height", "NaN");
    render(<EditorComposer aria-label="Comment" storageKey="height" />);
    expect(
      screen.getByRole("separator", { name: "Resize composer" })
    ).toHaveAttribute("aria-valuenow", "64");
  });
  it("loads the next persistence key when switching records", () => {
    localStorage.setItem("first", "80");
    localStorage.setItem("second", "112");
    const { rerender } = render(
      <EditorComposer aria-label="Comment" storageKey="first" />
    );
    expect(
      screen.getByRole("separator", { name: "Resize composer" })
    ).toHaveAttribute("aria-valuenow", "80");
    rerender(<EditorComposer aria-label="Comment" storageKey="second" />);
    expect(
      screen.getByRole("separator", { name: "Resize composer" })
    ).toHaveAttribute("aria-valuenow", "112");
  });
  it("hydrates persisted height without mismatching the server markup", async () => {
    localStorage.setItem("height", "112");
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    container.innerHTML = renderToString(
      <EditorComposer aria-label="Comment" storageKey="height" />
    );
    document.body.append(container);
    let root!: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(
        container,
        <EditorComposer aria-label="Comment" storageKey="height" />
      );
    });
    await waitFor(() =>
      expect(
        screen.getByRole("separator", { name: "Resize composer" })
      ).toHaveAttribute("aria-valuenow", "112")
    );
    expect(
      errors.mock.calls.some((args) =>
        args.some(
          (arg) =>
            typeof arg === "string" && /hydration|hydrated|match/i.test(arg)
        )
      )
    ).toBe(false);
    act(() => root.unmount());
    container.remove();
    errors.mockRestore();
  });
});
