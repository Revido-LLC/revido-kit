"use client";

import { Bell, Inbox, LayoutGrid, List } from "lucide-react";
import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { Tab, TabList, TabPanel, Tabs } from "./tabs";

const SIZES = ["sm", "md"] as const;

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <Tabs size="sm" defaultSelectedKey="overview">
        <TabList aria-label="Project sections">
          <Tab id="overview">Overview</Tab><Tab id="activity">Activity</Tab>
        </TabList>
      </Tabs>
    ),
    component: "Tabs",
    category: "navigation",
    status: "stable",
    description: "Section navigation with panels: nest Tab elements in a labelled TabList and matching TabPanel ids. Initialize defaultSelectedKey or control selectedKey/onSelectionChange.",
    whenToUse: ["Up to ~7 primary sections; the rest go in More.", "Sections of one object that each have their own content (Overview / Activity / Files) — tabs own a tabpanel.", "TabPanel is a flex column so nested narrow Pages can center; use gaps for sibling spacing and container padding for insets.", "Use variant=\"secondary\" for second-level navigation beneath primary tabs, such as a month or sub-section switch.", "Use TabList overflow items for secondary sections when more than seven choices cannot fit."],
    whenNotToUse: ["Never use the secondary variant as the only tab row.", "Choosing how the same data is presented (Board / List, Day / Week / Month) with no panels — use SegmentedControl.", "Navigating between unrelated pages — use the sidebar or links.", "On/off settings — use Switch."],
    keyboard: ["ArrowLeft / ArrowRight — move and select", "Home / End — first / last tab", "Enter / Space / ArrowDown on More — open the menu", "Escape in More — close and return focus", "Tab — into the panel"],
    tokens: ["background-sunken", "background-raised", "shadow-card", "foreground-secondary", "foreground", "border-subtle", "radius-button"],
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
      name: "Secondary navigation",
      description: "A quiet month switch beneath primary section tabs. Never use secondary as the only tab row.",
      render: () => (
        <Tabs defaultSelectedKey="month-close" className="w-(--size-step-80) max-w-full">
          <TabList aria-label="Finance sections">
            <Tab id="summary">Summary</Tab>
            <Tab id="month-close">Month close</Tab>
          </TabList>
          <TabPanel id="summary">Finance summary.</TabPanel>
          <TabPanel id="month-close">
            <Tabs variant="secondary" defaultSelectedKey="september">
              <TabList aria-label="Month close period">
                <Tab id="september">September</Tab>
                <Tab id="october">October</Tab>
              </TabList>
              <TabPanel id="september">September close.</TabPanel>
              <TabPanel id="october">October close.</TabPanel>
            </Tabs>
          </TabPanel>
        </Tabs>
      ),
      code: `<Tabs defaultSelectedKey="month-close">
  <TabList aria-label="Finance sections">
    <Tab id="summary">Summary</Tab>
    <Tab id="month-close">Month close</Tab>
  </TabList>
  <TabPanel id="summary">Finance summary.</TabPanel>
  <TabPanel id="month-close">
    <Tabs variant="secondary" defaultSelectedKey="september">
      <TabList aria-label="Month close period">
        <Tab id="september">September</Tab>
        <Tab id="october">October</Tab>
      </TabList>
      <TabPanel id="september">September close.</TabPanel>
      <TabPanel id="october">October close.</TabPanel>
    </Tabs>
  </TabPanel>
</Tabs>`,
    },
    {
      name: "With overflow",
      description: "More shares the segmented track and displays the active secondary section. The narrow example automatically moves trailing sections into its menu; the selected primary tab stays visible.",
      render: () => (
        <div className="flex w-full min-w-0 flex-col gap-4">
          <OverflowExample />
          <div className="w-(--size-step-64) max-w-full">
            <OverflowExample narrow />
          </div>
        </div>
      ),
      code: `<Tabs defaultSelectedKey="overview">
  <TabList aria-label="Project sections" overflow={{ items: [
    { id: "triage", label: "Triage", leading: { kind: "icon", icon: <Inbox /> } },
    { id: "updates", label: "Updates", leading: { kind: "icon", icon: <Bell /> }, badge: true },
  ] }}>
    <Tab id="overview">Overview</Tab>
    <Tab id="issues">Issues</Tab>
    <Tab id="team">Team</Tab>
  </TabList>
  <TabPanel id="triage">…</TabPanel>
</Tabs>`,
    },
    {
      name: "With panels",
      description: "Shows with panels with Tabs. Use it for up to ~7 primary sections; the rest go in More.",
      render: () => (
        <Tabs defaultSelectedKey="overview">
          <TabList aria-label="Deal">
            <Tab id="overview">Overview</Tab>
            <Tab id="activity">Activity</Tab>
            <Tab id="files" isDisabled>
              Files
            </Tab>
          </TabList>
          <TabPanel id="overview">
            <p className="text-foreground-secondary">Stage, value and owner.</p>
          </TabPanel>
          <TabPanel id="activity">
            <p className="text-foreground-secondary">Emails, calls and notes.</p>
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
        <ExampleMatrix label="Tabs sizes and icons" rows={SIZES} columns={["Layout"] as const} renderCell={(size) => (
          <Tabs size={size} defaultSelectedKey="list">
            <TabList aria-label={`Layout ${size}`}>
              <Tab id="list"><List /> List</Tab><Tab id="board"><LayoutGrid /> Board</Tab>
            </TabList>
          </Tabs>
        )} />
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

function OverflowExample({ narrow = false }: { narrow?: boolean }) {
  return (
    <Tabs defaultSelectedKey={narrow ? "overview" : "triage"}>
      <TabList aria-label={narrow ? "Narrow project sections" : "Project sections"} overflow={{ items: [
        { id: "triage", label: "Triage", leading: { kind: "icon", icon: <Inbox /> } },
        { id: "updates", label: "Updates", leading: { kind: "icon", icon: <Bell /> }, badge: true },
      ] }}>
        <Tab id="overview">Overview</Tab>
        <Tab id="issues">Issues</Tab>
        <Tab id="milestones">Milestones</Tab>
        <Tab id="team">Team</Tab>
        <Tab id="settings">Settings</Tab>
      </TabList>
      <TabPanel id="overview">Project overview.</TabPanel>
      <TabPanel id="issues">Open issues.</TabPanel>
      <TabPanel id="milestones">Delivery milestones.</TabPanel>
      <TabPanel id="team">Project team.</TabPanel>
      <TabPanel id="settings">Project settings.</TabPanel>
      <TabPanel id="triage">Feedback awaiting triage.</TabPanel>
      <TabPanel id="updates">Recent updates.</TabPanel>
    </Tabs>
  );
}
