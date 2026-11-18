// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RecordChip } from "./record-chip";
import { RecordPreview } from "./record-preview";
import type { RecordChipType } from "./record-chip";

afterEach(cleanup);

describe("RecordChip", () => {
  it("renders all 11 fixed record types with full accessible names and icons", () => {
    const types: RecordChipType[] = ["person", "client", "deal", "proposal", "project", "feature", "module", "task", "bug", "meeting", "doc"];
    const { container } = render(<>{types.map((type) => <RecordChip key={type} type={type} label="Long record name" displayId="ACME-1" href={`/records/${type}`} />)}</>);
    expect(container.querySelectorAll('[data-slot="record-chip"]')).toHaveLength(11);
    for (const type of types) expect(screen.getByRole("link", { name: `${["person", "meeting", "doc"].includes(type) ? "" : "ACME-1, "}Long record name, ${type}` })).toHaveAttribute("data-type", type);
    expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(10);
  });
  it("intercepts plain clicks and lets modified and middle clicks follow the link", () => {
    const onOpen = vi.fn();
    const { rerender } = render(<RecordChip type="deal" displayId="ACME-D2" label="Renewal" href="/deals/2" onOpen={onOpen} />);
    const link = screen.getByRole("link", { name: "ACME-D2, Renewal, deal" });
    const plain = new MouseEvent("click", { bubbles: true, cancelable: true });
    link.dispatchEvent(plain);
    expect(plain.defaultPrevented).toBe(true);
    expect(onOpen).toHaveBeenCalledWith({ type: "deal" });
    // Same-document navigation avoids jsdom's unimplemented cross-document navigation task.
    rerender(<RecordChip type="deal" displayId="ACME-D2" label="Renewal" href={window.location.href} onOpen={onOpen} />);
    for (const options of [{ metaKey: true }, { ctrlKey: true }, { button: 1 }]) {
      const event = new MouseEvent("click", { bubbles: true, cancelable: true, ...options });
      link.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    }
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
  it("uses a button without a page URL and keeps a loading label at the same width", () => {
    const open = vi.fn();
    const { container, rerender } = render(<RecordChip type="person" label="Ana Costa" onOpen={open} loading />);
    fireEvent.click(screen.getByRole("button", { name: "Ana Costa, person" }));
    expect(open).toHaveBeenCalledWith({ type: "person" });
    expect(container.querySelector('[data-slot="record-chip-label"]')).toHaveAttribute("data-loading", "true");
    rerender(<RecordChip type="person" label="Ana Costa" onOpen={open} />);
    expect(container.querySelector('[data-slot="record-chip-label"]')).toHaveTextContent("Ana Costa");
    expect(container.querySelector('[data-slot="record-chip-label"]')).not.toHaveAttribute("data-loading");
  });
  it("rejects unsafe links and keeps preview chips free of dialog semantics", () => {
    const preview = <RecordPreview type="feature" title="Navigation" />;
    const { container, rerender } = render(<RecordChip type="feature" label="Navigation" href="javascript:alert(1)" preview={preview} />);
    expect(container.querySelector("a")).toBeNull();
    expect(container.querySelector('[data-slot="record-chip"]')).not.toHaveAttribute("aria-haspopup");
    rerender(<RecordChip type="feature" label="Navigation" href="/features/navigation" preview={preview} />);
    expect(screen.getByRole("link", { name: "Navigation, feature" })).not.toHaveAttribute("aria-haspopup");
  });
  it("names a loading text chip through its content, without aria-label on a span", () => {
    const { container } = render(<RecordChip type="client" label="Acme" loading />);
    const chip = container.querySelector('[data-slot="record-chip"]');
    expect(chip?.tagName).toBe("SPAN");
    expect(chip).not.toHaveAttribute("aria-label");
    expect(chip).toHaveTextContent("Acme, client");
  });
  it("a chip with a preview but no link is still reachable by keyboard", () => {
    render(<RecordChip type="person" label="Sales User" preview={<RecordPreview type="person" title="Sales User" />} />);
    const chip = screen.getByRole("button", { name: /Sales User/ });
    expect(chip).toHaveAttribute("type", "button");
    expect(chip.tabIndex).toBe(0);
  });

  it("a chip with neither link nor preview stays plain text", () => {
    const { container } = render(<RecordChip type="person" label="Sales User" />);
    expect(container.querySelector("button, a")).toBeNull();
  });
});
