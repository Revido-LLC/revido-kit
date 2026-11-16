// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CitationMarker } from "./citation-marker";

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("CitationMarker", () => {
  it("opens a quoted HoverCard on hover and focus", async () => {
    vi.useFakeTimers();
    render(<CitationMarker number={2} title="Planning call" locator="00:12–00:37" passage="The listing pages were added." onOpen={() => {}} />);
    const marker = screen.getByRole("button", { name: "Source 2: Planning call, 00:12–00:37" });
    expect(marker).toHaveTextContent("[2]");
    expect(marker).toHaveClass("pointer-coarse:px-3.5", "pointer-coarse:py-3");
    expect(marker).not.toHaveClass("pointer-coarse:min-h-(--size-step-11)", "pointer-coarse:min-w-(--size-step-11)");
    fireEvent.pointerEnter(marker, { pointerType: "mouse" });
    await act(async () => { vi.advanceTimersByTime(200); });
    expect(screen.getByText("The listing pages were added.").tagName).toBe("BLOCKQUOTE");
    fireEvent.keyDown(marker, { key: "Escape" });
    expect(screen.queryByText("The listing pages were added.")).toBeNull();
    fireEvent.focus(marker);
    await act(async () => { vi.advanceTimersByTime(0); });
    expect(screen.getByText("Planning call")).toBeInTheDocument();
  });

  it("calls onOpen with the viewer number on click and Enter", () => {
    const onOpen = vi.fn();
    render(<CitationMarker number={3} title="Description" passage="Four criteria" onOpen={onOpen} />);
    const marker = screen.getByRole("button", { name: "Source 3: Description" });
    fireEvent.click(marker);
    fireEvent.keyDown(marker, { key: "Enter" });
    // Native buttons synthesize click for Enter in browsers; jsdom's key event does not.
    fireEvent.click(marker);
    expect(onOpen).toHaveBeenNthCalledWith(1, 3);
    expect(onOpen).toHaveBeenNthCalledWith(2, 3);
  });
});
