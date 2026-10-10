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
    expect(tab.className).toContain("data-[hovered]:not-data-[selected]:bg-background-hover");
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
});
