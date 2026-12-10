// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { Button } from "../button/button";
import { MenuItem } from "../menu/menu";
import { BULK_ACTION_BAR_HEIGHT_VAR, BulkActionBar, useBulkActionBarInset } from "./bulk-action-bar";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  document.documentElement.style.removeProperty(BULK_ACTION_BAR_HEIGHT_VAR);
});

describe("BulkActionBar", () => {
  it("renders nothing without a selection", () => {
    render(<BulkActionBar count={0} onClear={() => {}} />);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("shows the count, the visible actions and clears on request", () => {
    const onClear = vi.fn();
    const onArchive = vi.fn();
    render(<BulkActionBar count={3} onClear={onClear} actions={<Button onPress={onArchive}>Archive</Button>} />);
    expect(screen.getByRole("region", { name: "Bulk actions" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("3 selected");
    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    expect(onArchive).toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole("button", { name: "Clear selection" })[0]!);
    expect(onClear).toHaveBeenCalled();
  });

  it("puts the rest of the actions behind a labelled overflow menu", () => {
    const onExport = vi.fn();
    render(<BulkActionBar count={2} onClear={() => {}} overflowActions={<MenuItem onAction={onExport}>Export</MenuItem>} />);
    fireEvent.click(screen.getByRole("button", { name: "More actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Export" }));
    expect(onExport).toHaveBeenCalled();
  });

  it("leaves after a short exit and publishes its height only while open", () => {
    vi.useFakeTimers();
    const { rerender } = render(<BulkActionBar count={1} onClear={() => {}} />);
    expect(document.documentElement.style.getPropertyValue(BULK_ACTION_BAR_HEIGHT_VAR)).toBe("0px");
    rerender(<BulkActionBar count={0} onClear={() => {}} />);
    expect(screen.getByRole("region").closest("[data-slot=bulk-action-bar]")).toHaveAttribute("data-state", "closed");
    expect(document.documentElement.style.getPropertyValue(BULK_ACTION_BAR_HEIGHT_VAR)).toBe("");
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("gives the scroll container a bottom inset from the published height", () => {
    function Probe() {
      return <div data-testid="scroll" style={useBulkActionBarInset()} />;
    }
    render(<Probe />);
    expect(screen.getByTestId("scroll").style.paddingBlockEnd).toBe(`var(${BULK_ACTION_BAR_HEIGHT_VAR}, 0)`);
  });

  it("uses the Kit message catalog", () => {
    render(
      <KitProvider messages={{ "{count} selected": "{count} geselecteerd", "Bulk actions": "Bulkacties", "Clear selection": "Selectie wissen" }}>
        <BulkActionBar count={4} onClear={() => {}} />
      </KitProvider>,
    );
    expect(screen.getByRole("region", { name: "Bulkacties" })).toHaveTextContent("4 geselecteerd");
    expect(screen.getAllByRole("button", { name: "Selectie wissen" })).toHaveLength(2);
  });
});
