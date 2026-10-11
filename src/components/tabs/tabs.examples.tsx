import { Bell, Inbox, LayoutGrid, List } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Tab, TabList, TabPanel, Tabs } from "./tabs";

const SIZES = ["sm", "md"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "Tabs",
    category: "navigation",
    status: "stable",
    description: "Segmented tabs: a pill track with a sliding raised pill — the one tab system in the Kit. Shares its look and motion with SegmentedControl.",
    whenToUse: ["Up to ~7 primary sections; the rest go in More.", "Sections of one object that each have their own content (Overview / Activity / Files) — tabs own a tabpanel.", "Filtering a list by scope when the tabs are the page's primary navigation."],
    whenNotToUse: ["Choosing how the same data is presented (Board / List, Day / Week / Month) with no panels — use SegmentedControl.", "Navigating between unrelated pages — use the sidebar or links.", "On/off settings — use Switch."],
    keyboard: ["ArrowLeft / ArrowRight — move and select", "Home / End — first / last tab", "Enter / Space / ArrowDown on More — open the menu", "Escape in More — close and return focus", "Tab — into the panel"],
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
      name: "With overflow",
      description: "More shares the segmented track and displays the active secondary section. The narrow example automatically moves trailing sections into its menu; the selected primary tab stays visible.",
      render: () => (
        <div className="flex w-full min-w-0 flex-col gap-4">
          <OverflowExample />
          <div className="w-64 max-w-full">
            <OverflowExample narrow />
          </div>
        </div>
      ),
      code: `<Tabs defaultSelectedKey="overview">
  <TabList aria-label="Project sections" overflow={{ items: [
    { id: "triage", label: "Triage", icon: <Inbox /> },
    { id: "updates", label: "Updates", icon: <Bell />, badge: true },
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

function OverflowExample({ narrow = false }: { narrow?: boolean }) {
  return (
    <Tabs defaultSelectedKey={narrow ? "overview" : "triage"}>
      <TabList aria-label={narrow ? "Narrow project sections" : "Project sections"} overflow={{ items: [
        { id: "triage", label: "Triage", icon: <Inbox /> },
        { id: "updates", label: "Updates", icon: <Bell />, badge: true },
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
