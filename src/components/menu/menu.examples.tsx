"use client";

import { Archive, Copy, Ellipsis, Pencil, Trash2 } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import {
  ContextMenu,
  Menu,
  MenuItem,
  MenuSection,
  MenuSeparator,
  MenuTrigger,
  SubmenuTrigger,
  useContextMenu,
} from "./menu";

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <MenuTrigger>
        <Button variant="outline" size="sm">Actions</Button>
        <Menu aria-label="Record actions">
          <MenuItem leading={{ kind: "icon", icon: <Pencil /> }}>Edit</MenuItem>
          <MenuItem leading={{ kind: "icon", icon: <Copy /> }}>Duplicate</MenuItem>
          <MenuSeparator />
          <MenuItem leading={{ kind: "icon", icon: <Trash2 /> }} tone="danger">Delete</MenuItem>
        </Menu>
      </MenuTrigger>
    ),
    component: "Menu",
    category: "overlays",
    status: "stable",
    description: "Actions or options in a popover: icons, shortcuts, destructive items, sections, submenus, check/radio selection.",
    whenToUse: [
      "Row and record actions behind a \"more\" button.",
      "Display options (group by, visible properties) with selection.",
      "Right-click menus via ContextMenu — always mirrored in a visible menu.",
      "Menu sections own item insets; separators span the menu width without margins.",
    ],
    whenNotToUse: [
      "Choosing a form value — use Select or ComboBox.",
      "Searching many commands — use Command.",
      "Navigation between pages — use links.",
    ],
    keyboard: [
      "Enter / Space / ArrowDown on the trigger — open",
      "ArrowUp / ArrowDown — move",
      "ArrowRight — open submenu",
      "Type a letter — jump to item",
      "Enter — run",
      "Escape — close",
    ],
    tokens: ["popover", "background-hover", "destructive", "destructive-subtle", "foreground-tertiary", "z-popover"],
    subcomponents: ["MenuTrigger", "MenuItem", "MenuSection", "MenuSeparator", "SubmenuTrigger", "ContextMenu", "useContextMenu"],
    related: ["Button", "Command", "Popover"],
    controls: { placement: { type: "select", options: ["bottom start", "bottom end", "top start"], default: "bottom start" } },
    playground: ({ placement }) => (
      <MenuTrigger>
        <Button variant="outline">Actions</Button>
        <Menu placement={placement as "bottom start"}>
          <MenuItem leading={{ kind: "icon", icon: <Pencil /> }} shortcut="E">
            Edit
          </MenuItem>
          <MenuItem leading={{ kind: "icon", icon: <Copy /> }} shortcut="⌘D">
            Duplicate
          </MenuItem>
          <MenuSeparator />
          <MenuItem leading={{ kind: "icon", icon: <Trash2 /> }} tone="danger">
            Delete
          </MenuItem>
        </Menu>
      </MenuTrigger>
    ),
  },
  [
    {
      name: "Row actions",
      description: "Leading icons, trailing shortcuts, destructive last and separated.",
      render: () => (
        <MenuTrigger>
          <Button variant="ghost" size="icon" aria-label="More actions">
            <Ellipsis />
          </Button>
          <Menu>
            <MenuItem leading={{ kind: "icon", icon: <Pencil /> }} shortcut="E">
              Edit
            </MenuItem>
            <MenuItem leading={{ kind: "icon", icon: <Copy /> }} shortcut="⌘D">
              Duplicate
            </MenuItem>
            <SubmenuTrigger>
              <MenuItem leading={{ kind: "icon", icon: <Archive /> }}>Move to</MenuItem>
              <Menu>
                <MenuItem>Website redesign</MenuItem>
                <MenuItem>Mobile app</MenuItem>
              </Menu>
            </SubmenuTrigger>
            <MenuSeparator />
            <MenuItem leading={{ kind: "icon", icon: <Trash2 /> }} tone="danger">
              Delete
            </MenuItem>
          </Menu>
        </MenuTrigger>
      ),
      code: `<MenuTrigger>
  <Button variant="ghost" size="icon" aria-label="More actions"><Ellipsis /></Button>
  <Menu onAction={(key) => run(key)}>
    <MenuItem id="edit" leading={{ kind: "icon", icon: <Pencil /> }} shortcut="E">Edit</MenuItem>
    <SubmenuTrigger>
      <MenuItem>Move to</MenuItem>
      <Menu>…</Menu>
    </SubmenuTrigger>
    <MenuSeparator />
    <MenuItem id="delete" leading={{ kind: "icon", icon: <Trash2 /> }} tone="danger">Delete</MenuItem>
  </Menu>
</MenuTrigger>`,
    },
    {
      name: "Icon labels",
      description: "Use `leading` for shared option icons. Rich children also stay on one line and keep text truncation.",
      render: () => (
        <MenuTrigger>
          <Button variant="outline">Sections</Button>
          <Menu aria-label="Sections">
            <MenuItem id="edit" leading={{ kind: "icon", icon: <Pencil /> }}>Edit</MenuItem>
            <MenuItem id="copy" leading={{ kind: "icon", icon: <Copy /> }}>Copy link</MenuItem>
          </Menu>
        </MenuTrigger>
      ),
      code: `<MenuItem leading={{ kind: "icon", icon: <Pencil /> }}>Edit</MenuItem>
<MenuItem leading={{ kind: "icon", icon: <Copy /> }}>Copy link</MenuItem>`,
    },
    {
      name: "Selection",
      description: "Single selection uses a trailing check; multiple selection uses a leading checkbox, per section.",
      render: () => (
        <MenuTrigger>
          <Button variant="outline" size="sm">
            Display
          </Button>
          <Menu aria-label="Display options">
            <MenuSection title="Group by" selectionMode="single" defaultSelectedKeys={["status"]}>
              <MenuItem id="status">Status</MenuItem>
              <MenuItem id="assignee">Assignee</MenuItem>
              <MenuItem id="priority">Priority</MenuItem>
            </MenuSection>
            <MenuSection title="Properties" selectionMode="multiple" defaultSelectedKeys={["id", "due"]}>
              <MenuItem id="id">ID</MenuItem>
              <MenuItem id="due">Due date</MenuItem>
              <MenuItem id="labels">Labels</MenuItem>
            </MenuSection>
          </Menu>
        </MenuTrigger>
      ),
      code: `<Menu aria-label="Display options">
  <MenuSection title="Group by" selectionMode="single" selectedKeys={groupBy} onSelectionChange={setGroupBy}>
    <MenuItem id="status">Status</MenuItem>
  </MenuSection>
</Menu>`,
    },
    {
      name: "Context menu",
      description: "Right-click the card. Mirror these actions in a visible menu.",
      render: () => <ContextMenuExample />,
      code: `const menu = useContextMenu();
<div {...menu.triggerProps}>…</div>
<ContextMenu {...menu.menuProps} onAction={run}>
  <MenuItem id="open">Open</MenuItem>
</ContextMenu>`,
    },

    {
      name: "Actions with a submenu",
      description: "Keep everyday actions at the top and move a set of choices into a submenu.",
      render: () => (
        <MenuTrigger>
          <Button variant="outline">Project actions</Button>
          <Menu aria-label="Project actions">
            <MenuSection title="Client portal">
              <MenuItem id="rename">Rename</MenuItem>
            </MenuSection>
            <MenuSeparator />
            <SubmenuTrigger>
              <MenuItem id="status">Change status</MenuItem>
              <Menu aria-label="Change status">
                <MenuItem id="active">Active</MenuItem>
                <MenuItem id="on-hold">On hold</MenuItem>
              </Menu>
            </SubmenuTrigger>
          </Menu>
        </MenuTrigger>
      ),
      code: `<MenuTrigger>
  <Button variant="outline">Project actions</Button>
  <Menu aria-label="Project actions">
    <MenuSection title="Client portal">
      <MenuItem id="rename">Rename</MenuItem>
    </MenuSection>
    <MenuSeparator />
    <SubmenuTrigger>
      <MenuItem id="status">Change status</MenuItem>
      <Menu aria-label="Change status">
        <MenuItem id="active">Active</MenuItem>
        <MenuItem id="on-hold">On hold</MenuItem>
      </Menu>
    </SubmenuTrigger>
  </Menu>
</MenuTrigger>`,
    },
    {
      name: "Menu at a set position",
      description: "Pass viewport coordinates to open the menu from your own event, such as a click on a canvas; null closes it.",
      render: () => <PositionedMenu />,
      code: `<ContextMenu position={{ x: 240, y: 160 }}>
  <MenuItem id="open">Open task</MenuItem>
  <MenuItem id="copy">Copy link</MenuItem>
</ContextMenu>`,
    },
    {
      name: "Open in the page",
      description: "`inline` draws the menu where you write it, for docs, previews and tests. Nothing opens, and it does not take the focus.",
      render: () => (
        <Menu inline size="xs" aria-label="Task actions">
          <MenuItem id="open">Open task</MenuItem>
          <MenuItem id="copy" shortcut="⌘L">Copy link</MenuItem>
          <MenuSeparator />
          <MenuItem id="delete" tone="danger">Delete</MenuItem>
        </Menu>
      ),
      code: `<Menu inline size="xs" aria-label="Task actions">
  <MenuItem id="open">Open task</MenuItem>
  <MenuItem id="copy" shortcut="⌘L">Copy link</MenuItem>
  <MenuSeparator />
  <MenuItem id="delete" tone="danger">Delete</MenuItem>
</Menu>`,
    },
  ],
);

function PositionedMenu() {
  const menu = useContextMenu();
  return (
    <>
      <Button variant="outline" onClick={(event) => {
        const { left, bottom } = event.currentTarget.getBoundingClientRect();
        menu.openAt({ x: left, y: bottom });
      }}>Open task menu</Button>
      <ContextMenu {...menu.menuProps}>
        <MenuItem id="open">Open task</MenuItem>
        <MenuItem id="copy">Copy link</MenuItem>
      </ContextMenu>
    </>
  );
}

function ContextMenuExample() {
  const menu = useContextMenu();
  return (
    <>
      <div
        {...menu.triggerProps}
        className="flex h-(--size-step-24) w-(--size-step-64) items-center justify-center rounded-card border border-dashed border-border text-foreground-tertiary"
      >
        Right-click here
      </div>
      <ContextMenu {...menu.menuProps}>
        <MenuItem leading={{ kind: "icon", icon: <Pencil /> }}>Open</MenuItem>
        <MenuItem leading={{ kind: "icon", icon: <Copy /> }}>Copy link</MenuItem>
        <MenuSeparator />
        <MenuItem leading={{ kind: "icon", icon: <Trash2 /> }} tone="danger">
          Delete
        </MenuItem>
      </ContextMenu>
    </>
  );
}
