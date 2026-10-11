// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tab, TabList, TabPanel, Tabs } from "./tabs";

afterEach(cleanup);

function Example({ size, onSelectionChange }: { size?: "sm" | "md"; onSelectionChange?: (key: unknown) => void }) {
  return (
    <Tabs size={size} defaultSelectedKey="overview" onSelectionChange={onSelectionChange}>
      <TabList aria-label="Project">
        <Tab id="overview">Overview</Tab>
        <Tab id="activity">Activity</Tab>
        <Tab id="files" isDisabled>
          Files
        </Tab>
      </TabList>
      <TabPanel id="overview">Overview panel</TabPanel>
      <TabPanel id="activity">Activity panel</TabPanel>
      <TabPanel id="files">Files panel</TabPanel>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("renders a segmented tablist with the selected tab raised", () => {
    render(<Example />);
    const list = screen.getByRole("tablist", { name: "Project" });
    expect(list.className).toContain("rounded-pill");
    expect(list.className).toContain("bg-background-sunken");
    const overview = screen.getByRole("tab", { name: "Overview" });
    expect(overview).toHaveAttribute("aria-selected", "true");
    expect(overview.className).toContain("selected:bg-background-raised");
    expect(overview.className).toContain("h-control-compact");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Overview panel");
  });

  it("shows a pointer and fills an unselected tab on hover", () => {
    render(<Example />);
    const tab = screen.getByRole("tab", { name: "Activity" });
    expect(tab.className).toContain("cursor-pointer");
    expect(tab.className).toContain("hover:not-selected:bg-background-hover");
  });

  it("applies the small size", () => {
    render(<Example size="sm" />);
    expect(screen.getByRole("tab", { name: "Overview" }).className).toContain("h-6");
  });

  it("moves selection with arrow keys, skipping disabled tabs", () => {
    const onSelectionChange = vi.fn();
    render(<Example onSelectionChange={onSelectionChange} />);
    const overview = screen.getByRole("tab", { name: "Overview" });
    act(() => overview.focus());
    fireEvent.keyDown(overview, { key: "ArrowRight" });
    const activity = screen.getByRole("tab", { name: "Activity" });
    expect(activity).toHaveFocus();
    expect(activity).toHaveAttribute("aria-selected", "true");
    expect(onSelectionChange).toHaveBeenLastCalledWith("activity");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Activity panel");
    fireEvent.keyDown(activity, { key: "ArrowRight" });
    expect(overview).toHaveFocus();
  });

  it("selects on click", () => {
    render(<Example />);
    fireEvent.click(screen.getByRole("tab", { name: "Activity" }));
    expect(screen.getByRole("tab", { name: "Activity" })).toHaveAttribute("aria-selected", "true");
  });

  describe("sliding indicator (shared with SegmentedControl)", () => {
    // jsdom has no layout: give each tab a deterministic box.
    const geometry: Record<string, { left: number; width: number }> = {
      overview: { left: 2, width: 70 },
      activity: { left: 74, width: 60 },
    };
    const restore: Array<() => void> = [];
    const stub = (prop: "offsetLeft" | "offsetTop" | "offsetWidth" | "offsetHeight", read: (el: HTMLElement) => number) => {
      const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop);
      Object.defineProperty(HTMLElement.prototype, prop, { configurable: true, get() { return read(this as HTMLElement); } });
      restore.push(() => (original ? Object.defineProperty(HTMLElement.prototype, prop, original) : delete (HTMLElement.prototype as unknown as Record<string, unknown>)[prop]));
    };
    const isTab = (el: HTMLElement) => el.dataset.slot === "tab";
    const box = (el: HTMLElement) => geometry[(el.textContent ?? "").toLowerCase()] ?? { left: 0, width: 0 };
    const setup = () => {
      stub("offsetLeft", (el) => box(el).left);
      stub("offsetTop", (el) => (isTab(el) ? 2 : 0));
      stub("offsetWidth", (el) => (isTab(el) ? box(el).width : 0));
      stub("offsetHeight", (el) => (isTab(el) ? 28 : 0));
    };
    afterEach(() => { while (restore.length) restore.pop()?.(); });
    const indicator = () => document.querySelector<HTMLElement>('[data-slot="tab-indicator"]');

    // React Aria builds the tab collection after the first commit; the hook picks it up via MutationObserver.
    const settle = () => act(async () => { await new Promise((resolve) => requestAnimationFrame(() => resolve(null))); });

    it("renders a decorative pill behind the selected tab and hands it the raised surface", async () => {
      setup();
      render(<Example />);
      await settle();
      const pill = indicator();
      expect(pill).toHaveAttribute("aria-hidden", "true");
      expect(pill?.style.width).toBe("70px");
      expect(pill?.style.transform).toBe("translate(2px, 2px)");
      // The pill is not a tab and the track keeps only its tabs.
      expect(screen.getAllByRole("tab")).toHaveLength(3);
      expect(document.querySelector('[data-slot="tab-list-frame"]')).toHaveAttribute("data-pill");
      expect(screen.getByRole("tab", { name: "Overview" }).className).toContain("group-data-pill/segments:selected:bg-transparent");
      expect(pill?.className).not.toContain("transition-");
    });

    it("slides to the tab selected by the user, with a reduced-motion opt-out", async () => {
      setup();
      render(<Example />);
      await settle();
      await settle();
      await act(async () => { fireEvent.click(screen.getByRole("tab", { name: "Activity" })); });
      const pill = indicator();
      expect(pill?.style.width).toBe("60px");
      expect(pill?.style.transform).toBe("translate(74px, 2px)");
      expect(pill?.className).toContain("transition-[transform,width,height]");
      expect(pill?.className).toContain("motion-reduce:transition-none");
    });

    it("falls back to the static raised tab when nothing can be measured", () => {
      render(<Example />);
      expect(indicator()).toBeNull();
      expect(screen.getByRole("tab", { name: "Overview" }).className).toContain("selected:bg-background-raised");
      expect(document.querySelector('[data-slot="tab-list-frame"]')).not.toHaveAttribute("data-pill");
    });
  });
});
