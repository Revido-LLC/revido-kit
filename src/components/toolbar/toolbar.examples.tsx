import { ArrowDownUp, Filter, SlidersHorizontal } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { Tab, TabList, Tabs } from "../tabs/tabs";
import { Toolbar, ToolbarSeparator } from "./toolbar";

export const { meta, examples } = defineExamples(
  {
    component: "Toolbar",
    category: "actions",
    status: "beta",
    description: "A row of controls that is one tab stop with arrow-key navigation — filter and display bars.",
    whenToUse: ["Filter / sort / display bars above lists.", "Formatting rows in editors."],
    whenNotToUse: ["Page actions in the top bar — plain buttons.", "Switching views — use Tabs."],
    keyboard: ["Tab — enter / leave the toolbar", "ArrowLeft / ArrowRight — move between controls"],
    tokens: ["border"],
    subcomponents: ["ToolbarSeparator"],
    related: ["Button", "Menu", "Tabs"],
    playground: () => (
      <Toolbar aria-label="List controls">
        <Button variant="ghost" size="sm">
          <Filter /> Filter
        </Button>
        <Button variant="ghost" size="sm">
          <ArrowDownUp /> Sort
        </Button>
      </Toolbar>
    ),
  },
  [
    {
      name: "Filter bar",
      render: () => (
        <Toolbar aria-label="Tasks controls">
          <MenuTrigger>
            <Button variant="outline" size="sm">
              <Filter /> Filter
            </Button>
            <Menu>
              <MenuItem>Status</MenuItem>
              <MenuItem>Assignee</MenuItem>
              <MenuItem>Label</MenuItem>
            </Menu>
          </MenuTrigger>
          <Button variant="ghost" size="sm">
            <ArrowDownUp /> Sort
          </Button>
          <ToolbarSeparator />
          <Button variant="ghost" size="sm">
            <SlidersHorizontal /> Display
          </Button>
        </Toolbar>
      ),
      code: `<Toolbar aria-label="Tasks controls">
  <MenuTrigger>
    <Button variant="outline" size="sm"><Filter /> Filter</Button>
    <Menu>…</Menu>
  </MenuTrigger>
  <ToolbarSeparator />
  <Button variant="ghost" size="sm"><SlidersHorizontal /> Display</Button>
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
          <Button variant="ghost" size="sm">
            <Filter /> Filter
          </Button>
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
