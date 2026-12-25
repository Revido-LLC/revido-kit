// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Inbox } from "lucide-react";
import type { Key } from "react-aria-components";
import { KitProvider } from "../../providers/kit-provider";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tab, TabList, TabPanel, Tabs } from "./tabs";

afterEach(cleanup);

function OverflowExample({ selectedKey = "overview", onAction }: { selectedKey?: string; onAction?: (id: string | number) => boolean | void }) {
  return (
    <Tabs defaultSelectedKey={selectedKey}>
      <TabList aria-label="Sections" overflow={{ items: [
        { id: "triage", label: "Triage", leading: { kind: "icon", icon: <Inbox /> }, href: "/triage" },
        { id: "updates", label: "Updates", badge: true },
      ], onAction }}>
        <Tab id="overview">Overview</Tab>
        <Tab id="issues">Issues</Tab>
        <Tab id="team"><Inbox />Team</Tab>
      </TabList>
      <TabPanel id="overview">Overview panel</TabPanel>
      <TabPanel id="updates">Updates panel</TabPanel>
    </Tabs>
  );
}

describe("TabList overflow", () => {
  it("does not open a disabled Tabs overflow trigger", () => {
    render(
      <Tabs isDisabled defaultSelectedKey="overview">
        <TabList aria-label="Disabled sections" overflow={{ items: [{ id: "updates", label: "Updates" }] }}>
          <Tab id="overview">Overview</Tab>
        </TabList>
      </Tabs>,
    );
    const more = screen.getByRole("tab", { name: "More sections" });
    expect(more).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(more);
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.keyDown(more, { key: "ArrowDown" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("does not select or navigate a disabled overflow link", () => {
    const navigate = vi.fn();
    render(
      <KitProvider navigate={(href) => navigate(href)}>
        <Tabs defaultSelectedKey="overview">
          <TabList aria-label="Sections" overflow={{ items: [{ id: "triage", label: "Triage", href: "/triage", isDisabled: true }] }}>
            <Tab id="overview">Overview</Tab>
          </TabList>
        </Tabs>
      </KitProvider>,
    );
    const overview = screen.getByRole("tab", { name: "Overview" });
    fireEvent.click(screen.getByRole("tab", { name: "More sections" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Triage" }));
    expect(overview).toHaveAttribute("aria-selected", "true");
    expect(navigate).not.toHaveBeenCalled();
  });

  it("renders More inside the same segmented tablist with the shared tab styling and notification dot", () => {
    render(<OverflowExample />);
    const more = within(screen.getByRole("tablist")).getByRole("tab", { name: "More sections" });
    expect(more).toHaveAttribute("aria-haspopup", "menu");
    expect(more).toHaveAttribute("aria-selected", "false");
    expect(more).toHaveClass("rounded-pill", "h-control-height-md", "focus-visible:ring-2");
    expect(more.querySelector('[data-slot="tab-overflow-badge"]')).toHaveClass("bg-primary");
  });

  it("marks More selected and shows the selected overflow label", () => {
    render(<OverflowExample selectedKey="triage" />);
    const more = screen.getByRole("tab", { name: "More sections" });
    expect(more).toHaveAttribute("aria-selected", "true");
    expect(more).toHaveAttribute("data-selected", "true");
    expect(more).toHaveTextContent("Triage");
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "false");
  });

  it("opens a bottom-end Kit menu with icon and label rows and a notification dot", () => {
    render(<OverflowExample />);
    fireEvent.click(screen.getByRole("tab", { name: "More sections" }));
    const item = screen.getByRole("menuitem", { name: "Triage" });
    const row = item.querySelector('[data-slot="option-item-content"]');
    expect(row).toHaveClass("flex", "items-center");
    expect(row).toContainElement(screen.getByText("Triage"));
    expect(item.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
    expect(item.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "icon");
    expect(item.querySelector('[data-slot="option-leading"]')).toContainElement(item.querySelector("svg"));
    expect(screen.getByRole("menuitem", { name: "Updates" }).querySelector('[data-slot="tab-overflow-badge"]')).toHaveClass("bg-primary");
    expect(document.querySelector('[data-slot="menu-popover"]')).toHaveAttribute("data-placement", "bottom");
  });

  it("reaches More with arrow keys without selecting it, opens with ArrowDown, and restores focus on Escape", async () => {
    render(<OverflowExample />);
    const team = screen.getByRole("tab", { name: "Team" });
    act(() => team.focus());
    fireEvent.keyDown(team, { key: "ArrowRight" });
    const more = screen.getByRole("tab", { name: "More sections" });
    expect(more).toHaveFocus();
    expect(more).toHaveAttribute("aria-selected", "false");
    fireEvent.keyDown(more, { key: "ArrowDown" });
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Triage" })).toHaveFocus());
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(more).toHaveFocus());
  });

  it.each(["Enter", " "])("opens with %s and selects a non-link overflow panel", (key) => {
    render(<OverflowExample />);
    fireEvent.keyDown(screen.getByRole("tab", { name: "More sections" }), { key });
    fireEvent.click(screen.getByRole("menuitem", { name: "Updates" }));
    expect(screen.getByRole("tab", { name: "More sections" })).toHaveTextContent("Updates");
    expect(screen.getByRole("tab", { name: "More sections" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Updates panel");
  });

  it("runs a keyboard action once and lets it cancel panel selection", () => {
    const onAction = vi.fn(() => false);
    render(<OverflowExample onAction={onAction} />);
    fireEvent.keyDown(screen.getByRole("tab", { name: "More sections" }), { key: "ArrowDown" });
    const updates = screen.getByRole("menuitem", { name: "Updates" });
    act(() => updates.focus());
    fireEvent.keyDown(updates, { key: "Enter" });
    fireEvent.keyUp(updates, { key: "Enter" });
    expect(onAction).toHaveBeenCalledExactlyOnceWith("updates");
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Overview panel");
  });

  it("routes href items through KitProvider and supports cancelling an overflow action", () => {
    const navigate = vi.fn();
    const onAction = vi.fn(() => false);
    const view = render(<KitProvider navigate={(href) => navigate(href)}><OverflowExample onAction={onAction} /></KitProvider>);
    fireEvent.click(screen.getByRole("tab", { name: "More sections" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Triage" }));
    expect(onAction).toHaveBeenCalledWith("triage");
    expect(navigate).not.toHaveBeenCalled();
    view.rerender(<KitProvider navigate={(href) => navigate(href)}><OverflowExample /></KitProvider>);
    fireEvent.click(screen.getByRole("menuitem", { name: "Triage" }));
    expect(navigate).toHaveBeenCalledExactlyOnceWith("/triage");
  });

  it("preserves a status tab's leading when it moves into the overflow menu", async () => {
    let available = 340;
    const widths = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === "tab" || this.dataset.slot === "tab-overflow-measure" ? 80 : 0;
    });
    const containerWidth = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => available);
    const content = () => <Tabs defaultSelectedKey="overview"><TabList aria-label="Sections">
      <Tab id="overview">Overview</Tab>
      <Tab id="issues">Issues</Tab>
      <Tab id="doing" leading={{ kind: "status", category: "in-progress" }}>In progress</Tab>
    </TabList></Tabs>;
    try {
      const { rerender } = render(content());
      const tab = screen.getByRole("tab", { name: "In progress" });
      expect(tab.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
      expect(tab.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "status");
      expect(tab.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
      available = 180;
      rerender(content());
      await waitFor(() => expect(screen.queryByRole("tab", { name: "In progress" })).toBeNull());
      fireEvent.click(screen.getByRole("tab", { name: "More sections" }));
      const item = screen.getByRole("menuitem", { name: "In progress" });
      expect(item.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
      expect(item.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
      expect(item.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "status");
      expect(item.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    } finally {
      widths.mockRestore();
      containerWidth.mockRestore();
    }
  });

  it("collapses trailing tabs on resize, preserves the selected tab, and restores tabs when there is room", async () => {
    const observers: Array<{ callback: ResizeObserverCallback; targets: Set<Element> }> = [];
    vi.stubGlobal("ResizeObserver", class {
      targets = new Set<Element>();
      constructor(callback: ResizeObserverCallback) { observers.push({ callback, targets: this.targets }); }
      observe(target: Element) { this.targets.add(target); }
      unobserve(target: Element) { this.targets.delete(target); }
      disconnect() { this.targets.clear(); }
    });
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === "tab" || this.dataset.slot === "tab-overflow-measure" ? 80 : 0;
    });
    try {
      render(<OverflowExample selectedKey="team" />);
      const resize = (available: number) => act(() => {
        // The menu makes background controls inert, but ResizeObserver still
        // reports their layout while it is open.
        const list = document.querySelector('[data-slot="tab-list"]');
        for (const observer of observers) {
          if (list && observer.targets.has(list)) observer.callback([{ target: list, contentRect: { width: available } } as unknown as ResizeObserverEntry], {} as ResizeObserver);
        }
      });
      resize(180);
      await waitFor(() => expect(screen.queryByRole("tab", { name: "Issues" })).toBeNull());
      expect(screen.getByRole("tab", { name: "Team" })).toHaveAttribute("aria-selected", "true");
      fireEvent.click(screen.getByRole("tab", { name: "More sections" }));
      expect(screen.getByRole("menuitem", { name: "Issues" })).toBeInTheDocument();
      expect(screen.getByRole("menuitem", { name: "Triage" })).toBeInTheDocument();
      fireEvent.click(screen.getByRole("menuitem", { name: "Issues" }));
      expect(screen.getByRole("tab", { name: "Issues" })).toHaveAttribute("aria-selected", "true");
      expect(screen.queryByRole("tab", { name: "Team" })).toBeNull();
      fireEvent.click(screen.getByRole("tab", { name: "More sections" }));
      const team = screen.getByRole("menuitem", { name: "Team" });
      expect(team.querySelector('[data-slot="option-leading"]')).toHaveClass("flex", "items-center", "size-(--size-step-4)");
      expect(team.querySelector('[data-slot="option-leading"]')).toContainElement(team.querySelector("svg"));
      expect(team.querySelector('[data-slot="option-item-content"]')).toContainElement(screen.getByText("Team"));
      fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
      resize(500);
      await waitFor(() => expect(screen.getByRole("tab", { name: "Team" })).toBeInTheDocument());
      expect(screen.getByRole("tab", { name: "Overview" })).toBeInTheDocument();
      cleanup();
      render(
        <Tabs defaultSelectedKey="overview">
          <TabList aria-label="Automatic sections">
            <Tab id="overview">Overview</Tab>
            <Tab id="issues">Issues</Tab>
            <Tab id="team">Team</Tab>
          </TabList>
        </Tabs>,
      );
      expect(screen.queryByRole("tab", { name: "More sections" })).toBeNull();
      resize(180);
      await waitFor(() => expect(screen.getByRole("tab", { name: "More sections" })).toBeInTheDocument());
      fireEvent.click(screen.getByRole("tab", { name: "More sections" }));
      expect(screen.getByRole("menuitem", { name: "Team" })).toBeInTheDocument();
      expect(screen.getByRole("menuitem", { name: "Issues" })).toBeInTheDocument();
      resize(500);
      await waitFor(() => expect(screen.queryByRole("tab", { name: "More sections" })).toBeNull());
      expect(screen.getByRole("tab", { name: "Team" })).toBeInTheDocument();
    } finally {
      width.mockRestore();
      cleanup();
      vi.unstubAllGlobals();
    }
  });
});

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
    expect(overview.className).toContain("h-control-height-md");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Overview panel");
  });

  it("shows a pointer and fills an unselected tab on hover", () => {
    render(<Example />);
    const tab = screen.getByRole("tab", { name: "Activity" });
    expect(tab.className).toContain("cursor-pointer");
    expect(tab.className).toContain("hover:not-selected:bg-background-hover");
    expect(tab.className).toContain("pressed:bg-background-active");
  });

  it("applies the small size", () => {
    render(<Example size="sm" />);
    expect(screen.getByRole("tab", { name: "Overview" }).className).toContain("h-control-height-sm");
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
      triage: { left: 136, width: 80 },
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

    it("renders secondary tabs without a pill track and moves the selected underline with the keyboard", async () => {
      setup();
      render(
        <Tabs variant="secondary" defaultSelectedKey="overview">
          <TabList aria-label="Sub-sections">
            <Tab id="overview">Overview</Tab>
            <Tab id="activity">Activity</Tab>
          </TabList>
        </Tabs>,
      );
      await settle();
      await settle();
      const list = screen.getByRole("tablist", { name: "Sub-sections" });
      expect(list).toHaveClass("border-b", "border-border-subtle");
      expect(list).not.toHaveClass("rounded-pill");
      expect(list).not.toHaveClass("bg-background-sunken");
      const overview = screen.getByRole("tab", { name: "Overview" });
      expect(overview).toHaveAttribute("aria-selected", "true");
      expect(overview).toHaveClass("text-foreground-secondary", "selected:text-foreground", "selected:font-medium", "h-control-height-md", "focus-visible:ring-2");
      expect(overview).not.toHaveClass("selected:bg-background-raised");
      expect(indicator()).toHaveClass("bottom-0", "h-(--size-step-0-5)!", "bg-foreground", "rounded-none", "shadow-none");
      expect(indicator()?.style.width).toBe("70px");
      act(() => overview.focus());
      fireEvent.keyDown(overview, { key: "ArrowRight" });
      const activity = screen.getByRole("tab", { name: "Activity" });
      expect(activity).toHaveFocus();
      expect(activity).toHaveAttribute("aria-selected", "true");
      expect(overview).toHaveAttribute("aria-selected", "false");
      await waitFor(() => expect(indicator()?.style.width).toBe("60px"));
      expect(indicator()?.style.transform).toBe("translate(74px, 0px)");
      expect(indicator()).toHaveClass("motion-reduce:transition-none");
    });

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

    it("puts the indicator on More when an explicit overflow section is selected", async () => {
      setup();
      render(<OverflowExample selectedKey="triage" />);
      await settle();
      expect(indicator()?.style.width).toBe("80px");
      expect(indicator()?.style.transform).toBe("translate(136px, 2px)");
      expect(screen.getByRole("tab", { name: "More sections" })).toHaveAttribute("data-selected", "true");
    });

    it("falls back to the static raised tab when nothing can be measured", () => {
      render(<Example />);
      expect(indicator()).toBeNull();
      expect(screen.getByRole("tab", { name: "Overview" }).className).toContain("selected:bg-background-raised");
      expect(document.querySelector('[data-slot="tab-list-frame"]')).not.toHaveAttribute("data-pill");
    });
  });
});

describe("Tabs without panels", () => {
  it("only points aria-controls at a panel that exists", async () => {
    const { rerender } = render(<Tabs><TabList aria-label="Views"><Tab id="a">A</Tab><Tab id="b">B</Tab></TabList></Tabs>);
    for (const tab of screen.getAllByRole("tab")) expect(tab).not.toHaveAttribute("aria-controls");
    rerender(<Tabs><TabList aria-label="Views"><Tab id="a">A</Tab><Tab id="b">B</Tab></TabList><TabPanel id="a">First</TabPanel><TabPanel id="b">Second</TabPanel></Tabs>);
    await waitFor(() => expect(screen.getByRole("tab", { name: "A" })).toHaveAttribute("aria-controls", screen.getByRole("tabpanel").id));
  });
});

describe("TabList tabs that fold", () => {
  const WIDTH = 80;
  /** A strip the test resizes by hand, with 80px tabs side by side. */
  function measuredStrip() {
    const observers: Array<{ callback: ResizeObserverCallback; targets: Set<Element> }> = [];
    vi.stubGlobal("ResizeObserver", class {
      targets = new Set<Element>();
      constructor(callback: ResizeObserverCallback) { observers.push({ callback, targets: this.targets }); }
      observe(target: Element) { this.targets.add(target); }
      unobserve(target: Element) { this.targets.delete(target); }
      disconnect() { this.targets.clear(); }
    });
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === "tab" || this.dataset.slot === "tab-overflow-measure" ? WIDTH : 0;
    });
    const box = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const left = ["overview", "issues", "team"].indexOf(this.dataset.key ?? "") * WIDTH;
      return { left, right: left + WIDTH, top: 0, bottom: 30, x: left, y: 0, width: WIDTH, height: 30 } as DOMRect;
    });
    const listeners = vi.spyOn(window, "addEventListener");
    return {
      resize: (available: number) => act(() => {
        const list = document.querySelector('[data-slot="tab-list"]')!;
        for (const observer of observers) if (observer.targets.has(list)) observer.callback([{ target: list, contentRect: { width: available } } as unknown as ResizeObserverEntry], {} as ResizeObserver);
      }),
      watchers: () => listeners.mock.calls.filter(([type]) => type === "wheel"),
      /** A release the browser made, which jsdom cannot mark as trusted, at the middle of Team's first place. */
      releaseOnTeam: (under: Element) => act(() => {
        document.elementFromPoint = () => under;
        const release = { type: "pointerup", isTrusted: true, button: 0, clientX: 2.5 * WIDTH, clientY: 15 };
        for (const [type, watch] of listeners.mock.calls) if (type === "pointerup") (watch as (event: unknown) => void)(release);
      }),
      restore: () => {
        width.mockRestore(); box.mockRestore(); listeners.mockRestore(); vi.unstubAllGlobals();
        delete (document as Partial<Document>).elementFromPoint;
      },
    };
  }

  function Strip({ team = true, explicit = false, onSelectionChange }: { team?: boolean; explicit?: boolean; onSelectionChange?: (key: Key) => void }) {
    return (
      <Tabs defaultSelectedKey="overview" onSelectionChange={onSelectionChange}>
        <TabList aria-label="Sections" overflow={explicit ? { items: [{ id: "updates", label: "Updates" }] } : undefined}>
          <Tab id="overview">Overview</Tab>
          <Tab id="issues">Issues</Tab>
          {team ? <Tab id="team">Team</Tab> : null}
        </TabList>
      </Tabs>
    );
  }

  for (const explicit of [false, true]) {
    it(`moves the focus of a tab that folds on a resize, ${explicit ? "with" : "without"} items of its own`, async () => {
      const strip = measuredStrip();
      try {
        render(<Strip explicit={explicit} />);
        strip.resize(1000);
        const team = screen.getByRole("tab", { name: "Team" });
        act(() => team.focus());
        strip.resize(200);
        await waitFor(() => expect(screen.queryByRole("tab", { name: "Team" })).toBeNull());
        // React Aria's own reset: the next tab there was, or with none after, the nearest one left before.
        const next = screen.getByRole("tab", { name: explicit ? "More sections" : "Overview" });
        await waitFor(() => expect(document.activeElement).toBe(next));
        expect(next).toHaveAttribute("tabindex", "0");
      } finally { strip.restore(); }
    });
  }

  it("watches for a press from before mount once, not for React Aria's hidden copy too", () => {
    const strip = measuredStrip();
    try {
      render(<Strip />);
      expect(strip.watchers()).toHaveLength(1);
    } finally { strip.restore(); }
  });

  it("gives a release on the strip to the tab that folded from there", async () => {
    const strip = measuredStrip();
    const select = vi.fn();
    try {
      render(<Strip onSelectionChange={select} />);
      strip.resize(200);
      await waitFor(() => expect(screen.queryByRole("tab", { name: "Team" })).toBeNull());
      strip.releaseOnTeam(screen.getByRole("tab", { name: "More sections" }));
      await waitFor(() => expect(select).toHaveBeenCalledWith("team"));
    } finally { strip.restore(); }
  });

  it("ignores a release on something that covers the strip", async () => {
    const strip = measuredStrip();
    const select = vi.fn();
    const overlay = document.body.appendChild(document.createElement("div"));
    try {
      render(<Strip onSelectionChange={select} />);
      strip.resize(200);
      await waitFor(() => expect(screen.queryByRole("tab", { name: "Team" })).toBeNull());
      strip.releaseOnTeam(overlay);
      await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
      expect(select).not.toHaveBeenCalled();
    } finally { overlay.remove(); strip.restore(); }
  });

  it("forgets a press on a tab that was removed, so its return does not select it", async () => {
    const strip = measuredStrip();
    const select = vi.fn();
    try {
      const view = render(<Strip onSelectionChange={select} />);
      strip.resize(200);
      await waitFor(() => expect(screen.queryByRole("tab", { name: "Team" })).toBeNull());
      view.rerender(<Strip team={false} onSelectionChange={select} />);
      strip.releaseOnTeam(document.body);
      view.rerender(<Strip onSelectionChange={select} />);
      strip.resize(1000);
      await waitFor(() => expect(screen.getByRole("tab", { name: "Team" })).toBeTruthy());
      await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
      expect(select).not.toHaveBeenCalled();
    } finally { strip.restore(); }
  });
});
