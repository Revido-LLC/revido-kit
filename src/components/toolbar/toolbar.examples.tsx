import { ArrowDownUp, CircleDashed, Filter, SlidersHorizontal, Tag, User } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuSection, MenuTrigger } from "../menu/menu";
import { Tab, TabList, Tabs } from "../tabs/tabs";
import { ViewControlsDemo } from "../filter-bar/view-controls.demo";
import { Toolbar, ToolbarSeparator } from "./toolbar";

/**
 * Real menus behind the demo buttons. Filtering itself (field → values →
 * chips) is the FilterBuilder pattern — see Usage below; Toolbar only lays
 * the controls out and gives them arrow-key navigation.
 */
function FilterMenu({ variant = "ghost" }: { variant?: "ghost" | "outline" }) {
  return (
    <MenuTrigger>
      <Button variant={variant} size="sm">
        <Filter /> Filter
      </Button>
      <Menu aria-label="Filter by">
        <MenuItem icon={<CircleDashed />}>Status</MenuItem>
        <MenuItem icon={<User />}>Assignee</MenuItem>
        <MenuItem icon={<Tag />}>Label</MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

function SortMenu() {
  return (
    <MenuTrigger>
      <Button variant="ghost" size="sm">
        <ArrowDownUp /> Sort
      </Button>
      <Menu aria-label="Sort by" selectionMode="single" defaultSelectedKeys={["updated"]}>
        <MenuItem id="updated">Last updated</MenuItem>
        <MenuItem id="created">Created</MenuItem>
        <MenuItem id="priority">Priority</MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

function DisplayMenu() {
  return (
    <MenuTrigger>
      <Button variant="ghost" size="sm">
        <SlidersHorizontal /> Display
      </Button>
      <Menu aria-label="Display properties" selectionMode="multiple" defaultSelectedKeys={["status", "assignee"]}>
        <MenuSection title="Show on rows">
          <MenuItem id="status">Status</MenuItem>
          <MenuItem id="assignee">Assignee</MenuItem>
          <MenuItem id="points">Story points</MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "Toolbar",
    category: "actions",
    status: "beta",
    description: "A row of controls that is one tab stop with arrow-key navigation — filter and display bars.",
    whenToUse: ["Filter / sort / display bars above lists.", "Formatting rows in editors."],
    whenNotToUse: [
      "Page actions in the top bar — plain buttons.",
      "Switching views — use Tabs.",
      "As the filter UI itself — filtering (field → values → active chips, Linear-style) is the FilterBuilder pattern; Toolbar only hosts its trigger.",
    ],
    keyboard: ["Tab — enter / leave the toolbar", "ArrowLeft / ArrowRight — move between controls"],
    tokens: ["border"],
    subcomponents: ["ToolbarSeparator"],
    related: ["Button", "Menu", "Tabs"],
    playground: () => (
      <Toolbar aria-label="List controls">
        <FilterMenu />
        <SortMenu />
      </Toolbar>
    ),
    playgroundCode: () => `<Toolbar aria-label="List controls">
  <MenuTrigger>
    <Button variant="ghost" size="sm"><Filter /> Filter</Button>
    <Menu aria-label="Filter by">…</Menu>
  </MenuTrigger>
  <MenuTrigger>
    <Button variant="ghost" size="sm"><ArrowDownUp /> Sort</Button>
    <Menu aria-label="Sort by" selectionMode="single">…</Menu>
  </MenuTrigger>
</Toolbar>`,
  },
  [
    {
      name: "View controls",
      description: "The list toolbar with state: FilterButton, SortMenu and DisplayOptions show what's applied, chips list active filters, Reset view restores the defaults.",
      render: () => <ViewControlsDemo initialFilters={{ status: { values: ["in-progress", "todo"] } }} />,
      code: `<Toolbar aria-label="View controls">
  <FilterButton … />
  <SortMenu … />
  <ToolbarSeparator />
  <DisplayOptions … />
</Toolbar>`,
    },
    {
      name: "Filter bar",
      render: () => (
        <Toolbar aria-label="Tasks controls">
          <FilterMenu variant="outline" />
          <SortMenu />
          <ToolbarSeparator />
          <DisplayMenu />
        </Toolbar>
      ),
      code: `<Toolbar aria-label="Tasks controls">
  <MenuTrigger>
    <Button variant="outline" size="sm"><Filter /> Filter</Button>
    <Menu aria-label="Filter by">…</Menu>
  </MenuTrigger>
  <MenuTrigger>
    <Button variant="ghost" size="sm"><ArrowDownUp /> Sort</Button>
    <Menu aria-label="Sort by" selectionMode="single" defaultSelectedKeys={["updated"]}>…</Menu>
  </MenuTrigger>
  <ToolbarSeparator />
  <MenuTrigger>
    <Button variant="ghost" size="sm"><SlidersHorizontal /> Display</Button>
    <Menu aria-label="Display properties" selectionMode="multiple">…</Menu>
  </MenuTrigger>
</Toolbar>`,
    },
    {
      name: "With segmented tabs",
      render: () => (
        <Toolbar aria-label="View controls">
          <Tabs size="sm" defaultSelectedKey="list">
            <TabList aria-label="Layout">
              <Tab id="list">List</Tab>
              <Tab id="board">Board</Tab>
            </TabList>
          </Tabs>
          <ToolbarSeparator />
          <FilterMenu />
        </Toolbar>
      ),
      code: `<Toolbar aria-label="View controls">
  <Tabs size="sm">…</Tabs>
  <ToolbarSeparator />
  <Button variant="ghost" size="sm"><Filter /> Filter</Button>
</Toolbar>`,
    },
  ],
);
