"use client";

import { Fragment, useState } from "react";
import {
  ArrowDownUp,
  Bold,
  CircleDashed,
  Filter,
  Italic,
  Link,
  SlidersHorizontal,
  Tag,
  User,
} from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuSection, MenuTrigger } from "../menu/menu";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { ViewControlsDemo } from "../filter-bar/view-controls.demo";
import { Toolbar, ToolbarSeparator } from "./toolbar";

/**
 * Real menus behind the demo buttons. Filtering itself (field → values →
 * chips) is the FilterBuilder pattern — see Usage below; Toolbar only lays
 * the controls out and gives them arrow-key navigation.
 */
function FilterMenu() {
  return (
    <MenuTrigger>
      <Button variant="outline" size="md">
        <Filter /> Filter
      </Button>
      <Menu aria-label="Filter by">
        <MenuItem leading={{ kind: "icon", icon: <CircleDashed /> }}>Status</MenuItem>
        <MenuItem leading={{ kind: "icon", icon: <User /> }}>Assignee</MenuItem>
        <MenuItem leading={{ kind: "icon", icon: <Tag /> }}>Label</MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

function SortMenu() {
  return (
    <MenuTrigger>
      <Button variant="outline" size="md">
        <ArrowDownUp /> Sort
      </Button>
      <Menu
        aria-label="Sort by"
        selectionMode="single"
        defaultSelectedKeys={["updated"]}
      >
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
      <Button variant="outline" size="md">
        <SlidersHorizontal /> Display
      </Button>
      <Menu
        aria-label="Display properties"
        selectionMode="multiple"
        defaultSelectedKeys={["status", "assignee"]}
      >
        <MenuSection title="Show on rows">
          <MenuItem id="status">Status</MenuItem>
          <MenuItem id="assignee">Assignee</MenuItem>
          <MenuItem id="points">Story points</MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
}

type DemoSize = "xs" | "sm" | "md" | "lg";

function ToolbarPlayground({
  orientation,
  separators,
  itemCount,
  includeMenu,
  size,
}: {
  orientation: "horizontal" | "vertical";
  separators: boolean;
  itemCount: number;
  includeMenu: boolean;
  size: DemoSize;
}) {
  const [pressed, setPressed] = useState<Set<number>>(new Set());
  return (
    <Toolbar
      aria-label="Playground actions"
      orientation={orientation}
      className="flex-wrap"
    >
      {Array.from(
        { length: Math.min(6, Math.max(2, Math.round(itemCount))) },
        (_, index) => (
          <Fragment key={index}>
            {separators && index > 0 ? <ToolbarSeparator /> : null}
            <Button
              variant="outline"
              size={size}
              aria-pressed={pressed.has(index)}
              onPress={() => {
                setPressed((previous) => {
                  const next = new Set(previous);
                  if (next.has(index)) next.delete(index);
                  else next.add(index);
                  return next;
                });
              }}
            >
              Action {index + 1}
            </Button>
          </Fragment>
        )
      )}
      {includeMenu ? (
        <>
          {separators ? <ToolbarSeparator /> : null}
          <MenuTrigger>
            <Button variant="outline" size={size}>
              More actions
            </Button>
            <Menu aria-label="More actions">
              <MenuItem onAction={() => setPressed(new Set())}>
                Reset view
              </MenuItem>
            </Menu>
          </MenuTrigger>
        </>
      ) : null}
    </Toolbar>
  );
}

function EditorFormatting() {
  const [pressed, setPressed] = useState({
    Bold: false,
    Italic: false,
    Link: false,
  });
  return (
    <Toolbar aria-label="Editor formatting">
      {(
        [
          { label: "Bold", Icon: Bold },
          { label: "Italic", Icon: Italic },
          { label: "Link", Icon: Link },
        ] as const
      ).map(({ label, Icon }) => (
        <Button
          key={label}
          variant="ghost"
          size="md"
          aria-pressed={pressed[label]}
          onPress={() =>
            setPressed((previous) => ({
              ...previous,
              [label]: !previous[label],
            }))
          }
        >
          <Icon /> {label}
        </Button>
      ))}
    </Toolbar>
  );
}

function GanttZoom() {
  const [zoom, setZoom] = useState("week");
  return (
    <Toolbar aria-label="Timeline zoom">
      <SegmentedControl
        aria-label="Zoom"
        size="md"
        value={zoom}
        onChange={setZoom}
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
      />
      <ToolbarSeparator />
      <Button variant="outline" size="md" onPress={() => setZoom("week")}>
        Today
      </Button>
    </Toolbar>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <EditorFormatting />,
    component: "Toolbar",
    category: "actions",
    status: "stable",
    description:
      "A row of controls that is one tab stop with arrow-key navigation — filter and display bars.",
    whenToUse: [
      "Filter / sort / display bars above lists.",
      "Formatting rows in editors.",
      "Timeline zoom and overlay controls.",
    ],
    whenNotToUse: [
      "Page actions in the top bar — plain buttons.",
      "Switching views alone — use SegmentedControl.",
      "As the filter UI itself — filtering (field → values → active chips, Linear-style) is the FilterBuilder pattern; Toolbar only hosts its trigger.",
    ],
    keyboard: [
      "Tab / Shift+Tab — enter or leave the whole toolbar; re-entry restores the last focused control.",
      "Horizontal: ArrowLeft / ArrowRight move between controls; ArrowDown opens a Select or Menu trigger.",
      "Vertical: ArrowUp / ArrowDown move between controls; Enter / Space open triggers.",
      "Enter / Space — activate the focused button or segmented choice; Escape closes an open overlay.",
    ],
    tokens: ["border"],
    subcomponents: ["ToolbarSeparator"],
    related: ["Button", "Menu", "Select", "SegmentedControl"],
    controls: {
      orientation: {
        type: "select",
        options: ["horizontal", "vertical"],
        default: "horizontal",
      },
      separators: { type: "boolean", default: true },
      itemCount: {
        type: "number",
        default: 3,
        min: 2,
        max: 6,
        step: 1,
        description:
          "Number of action buttons; the optional menu adds one trigger.",
      },
      includeMenu: { type: "boolean", default: false },
      size: {
        type: "select",
        options: ["xs", "sm", "md", "lg"],
        default: "md",
      },
    },
    playground: ({ orientation, separators, itemCount, includeMenu, size }) => (
      <ToolbarPlayground
        orientation={orientation as "horizontal" | "vertical"}
        separators={separators}
        itemCount={itemCount}
        includeMenu={includeMenu}
        size={size as DemoSize}
      />
    ),
    playgroundCode: ({
      orientation,
      separators,
      itemCount,
      includeMenu,
      size,
    }) => {
      const controls = Array.from(
        { length: Math.min(6, Math.max(2, Math.round(itemCount))) },
        (_, index) =>
          `${
            separators && index > 0 ? "  <ToolbarSeparator />\n" : ""
          }  <Button variant="outline" size="${size}">Action ${
            index + 1
          }</Button>`
      );
      if (includeMenu)
        controls.push(`${
          separators ? "  <ToolbarSeparator />\n" : ""
        }  <MenuTrigger>
    <Button variant="outline" size="${size}">More actions</Button>
    <Menu aria-label="More actions">
      <MenuItem onAction={resetView}>Reset view</MenuItem>
    </Menu>
  </MenuTrigger>`);
      return `<Toolbar aria-label="Playground actions" orientation="${orientation}" className="flex-wrap">
${controls.join("\n")}
</Toolbar>`;
    },
  },
  [
    {
      name: "View controls",
      description:
        "Filter, sort and display controls with active chips and Reset view.",
      render: () => (
        <ViewControlsDemo
          initialFilters={{ status: { values: ["in-progress", "todo"] } }}
        />
      ),
      code: `<Toolbar aria-label="View controls">
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
  <SortMenu options={sorts} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />
  <ToolbarSeparator />
  <DisplayOptions layouts={layouts} orderings={orderings} value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />
</Toolbar>`,
    },
    {
      name: "Filter bar",
      description: "Shows filter bar with Toolbar. Use it to filter / sort / display bars above lists.",
      render: () => (
        <Toolbar aria-label="Tasks controls" className="flex-wrap">
          <FilterMenu />
          <SortMenu />
          <ToolbarSeparator />
          <DisplayMenu />
        </Toolbar>
      ),
      code: `<Toolbar aria-label="Tasks controls" className="flex-wrap">
  <MenuTrigger>
    <Button variant="outline" size="md"><Filter /> Filter</Button>
    <Menu aria-label="Filter by">…</Menu>
  </MenuTrigger>
  <MenuTrigger>
    <Button variant="outline" size="md"><ArrowDownUp /> Sort</Button>
    <Menu aria-label="Sort by" selectionMode="single">…</Menu>
  </MenuTrigger>
  <ToolbarSeparator />
  <MenuTrigger>
    <Button variant="outline" size="md"><SlidersHorizontal /> Display</Button>
    <Menu aria-label="Display properties" selectionMode="multiple">…</Menu>
  </MenuTrigger>
</Toolbar>`,
    },
    {
      name: "Editor formatting",
      description:
        "Independent formatting toggles announce their state with aria-pressed.",
      render: () => <EditorFormatting />,
      code: `<Toolbar aria-label="Editor formatting">
  <Button variant="ghost" aria-pressed={bold} onPress={() => setBold(!bold)}><Bold /> Bold</Button>
  <Button variant="ghost" aria-pressed={italic} onPress={() => setItalic(!italic)}><Italic /> Italic</Button>
  <Button variant="ghost" aria-pressed={link} onPress={() => setLink(!link)}><Link /> Link</Button>
</Toolbar>`,
    },
    {
      name: "Gantt zoom",
      description:
        "Arrow to a zoom choice, then Enter or Space to select it. Today restores the current week in this demo.",
      render: () => <GanttZoom />,
      code: `<Toolbar aria-label="Timeline zoom">
  <SegmentedControl aria-label="Zoom" size="md" value={zoom} onChange={setZoom}
    options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
  <ToolbarSeparator />
  <Button variant="outline" onPress={() => setZoom("week")}>Today</Button>
</Toolbar>`,
    },

    {
      name: "Actions in two groups",
      description: "Separate the buttons that change the view from the ones that do something with it.",
      render: () => (
        <Toolbar aria-label="Invoice actions">
          <Button variant="outline">Filter</Button>
          <Button variant="outline">Sort</Button>
          <ToolbarSeparator />
          <Button variant="ghost">Export</Button>
        </Toolbar>
      ),
      code: `<Toolbar aria-label="Invoice actions">
  <Button variant="outline">Filter</Button>
  <Button variant="outline">Sort</Button>
  <ToolbarSeparator />
  <Button variant="ghost">Export</Button>
</Toolbar>`,
    },
  ]
);
