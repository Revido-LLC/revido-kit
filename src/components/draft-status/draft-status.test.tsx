// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { KitProvider } from "../../providers/kit-provider";
import { DraftStatus } from "./draft-status";

afterEach(cleanup);

describe("DraftStatus", () => {
  it.each([["loading", "Loading draft…"], ["saving", "Saving…"], ["saved", "Saved"], ["offline", "Offline · retrying"], ["error", "Not saved · retry"], ["conflict", "Not saved · retry"]] as const)("announces %s quietly with semantic token styling", (status, label) => {
    const { container } = render(<DraftStatus status={status} />);
    expect(screen.getByRole("status")).toHaveTextContent(label);
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    expect(container.firstChild).toHaveClass("text-xs", "text-foreground-tertiary");
    expect(container.firstChild).toHaveAttribute("data-slot", "draft-status");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("says a prepared reply is ready and that nothing was sent", () => {
    const { container, rerender } = render(<DraftStatus status="ready" onRetry={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("Reply ready Not sent yet");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<KitProvider motion={false} messages={{ "Reply ready": "Antwoord klaar", "Not sent yet": "Nog niet verstuurd" }}><DraftStatus status="ready" /></KitProvider>);
    expect(screen.getByRole("status")).toHaveTextContent("Antwoord klaar Nog niet verstuurd");
  });

  it("localizes state and retry through KitProvider messages and retries on press", () => {
    const onRetry = vi.fn();
    render(<KitProvider motion={false} locale="nl-NL" messages={{ "Offline · retrying": "Offline · we proberen het opnieuw", "Retry": "Opnieuw proberen" }}><DraftStatus status="offline" onRetry={onRetry} /></KitProvider>);
    expect(screen.getByRole("status")).toHaveTextContent("Offline · we proberen het opnieuw");
    fireEvent.click(screen.getByRole("button", { name: "Opnieuw proberen" })); expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("updates localized state without remounting and hides retry while saving", () => {
    const { rerender } = render(<DraftStatus status="error" onRetry={() => {}} />);
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    rerender(<KitProvider motion={false} messages={{ "Saving…": "Opslaan…" }}><DraftStatus status="saving" onRetry={() => {}} /></KitProvider>);
    expect(screen.getByRole("status")).toHaveTextContent("Opslaan…"); expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("forwards the root ref, DOM attributes and consumer styling", () => {
    const ref = createRef<HTMLDivElement>();
    render(<DraftStatus status="saved" ref={ref} id="draft-meta" className="custom-meta" />);
    expect(ref.current).toHaveAttribute("id", "draft-meta"); expect(ref.current).toHaveClass("custom-meta");
  });
});
