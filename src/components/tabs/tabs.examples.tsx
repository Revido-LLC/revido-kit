import { LayoutGrid, List } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Tab, TabList, TabPanel, Tabs } from "./tabs";

const SIZES = ["sm", "md"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "Tabs",
    category: "navigation",
    status: "stable",
    description: "Segmented tabs: a pill track with a sliding raised pill — the one tab system in the Kit. Shares its look and motion with SegmentedControl.",
    whenToUse: ["Sections of one object that each have their own content (Overview / Activity / Files) — tabs own a tabpanel.", "Filtering a list by scope when the tabs are the page's primary navigation."],
    whenNotToUse: ["Choosing how the same data is presented (Board / List, Day / Week / Month) with no panels — use SegmentedControl.", "Navigating between unrelated pages — use the sidebar or links.", "On/off settings — use Switch."],
    keyboard: ["ArrowLeft / ArrowRight — move and select", "Home / End — first / last tab", "Tab — into the panel"],
    tokens: ["background-sunken", "background-raised", "shadow-card", "foreground-secondary", "radius-pill"],
    subcomponents: ["TabList", "Tab", "TabPanel"],
    related: ["SegmentedControl", "Toolbar", "Button"],
    controls: { size: { type: "select", options: SIZES, default: "md" } },
    playground: ({ size }) => (
      <Tabs size={size as (typeof SIZES)[number]} defaultSelectedKey="overview">
        <TabList aria-label="Project">
          <Tab id="overview">Overview</Tab>
          <Tab id="tasks">Tasks</Tab>
          <Tab id="files">Files</Tab>
        </TabList>
      </Tabs>
    ),
  },
  [
    {
      name: "With panels",
      render: () => (
        <Tabs defaultSelectedKey="overview">
          <TabList aria-label="Deal">
            <Tab id="overview">Overview</Tab>
            <Tab id="activity">Activity</Tab>
            <Tab id="files" isDisabled>
              Files
            </Tab>
          </TabList>
          <TabPanel id="overview" className="text-foreground-secondary">
            Stage, value and owner.
          </TabPanel>
          <TabPanel id="activity" className="text-foreground-secondary">
            Emails, calls and notes.
          </TabPanel>
          <TabPanel id="files">Files</TabPanel>
        </Tabs>
      ),
      code: `<Tabs defaultSelectedKey="overview">
  <TabList aria-label="Deal">
    <Tab id="overview">Overview</Tab>
    <Tab id="activity">Activity</Tab>
  </TabList>
  <TabPanel id="overview">…</TabPanel>
  <TabPanel id="activity">…</TabPanel>
</Tabs>`,
    },
    {
      name: "Sizes and icons",
      description: "md matches a 32px control; sm (28px) for toolbars.",
      render: () => (
        <div className="flex flex-col items-start gap-3">
          {SIZES.map((size) => (
            <Tabs key={size} size={size} defaultSelectedKey="list">
              <TabList aria-label={`Layout ${size}`}>
                <Tab id="list">
                  <List /> List
                </Tab>
                <Tab id="board">
                  <LayoutGrid /> Board
                </Tab>
              </TabList>
            </Tabs>
          ))}
        </div>
      ),
      code: `<Tabs size="sm" selectedKey={layout} onSelectionChange={setLayout}>
  <TabList aria-label="Layout">
    <Tab id="list"><List /> List</Tab>
    <Tab id="board"><LayoutGrid /> Board</Tab>
  </TabList>
</Tabs>`,
    },
  ],
);
