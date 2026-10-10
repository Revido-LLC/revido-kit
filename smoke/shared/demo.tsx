"use client";

/**
 * The same client UI in both fixture apps: real Kit components wired the way
 * a client project would use them. kit.spec.ts asserts on the data-testids.
 */
import { useState } from "react";
import {
  Button,
  FilterBar,
  Menu,
  MenuItem,
  MenuTrigger,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarToggle,
  type FilterValue,
} from "@revido-llc/kit";

const FIELDS = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "todo", label: "Todo", count: 2 },
      { value: "done", label: "Done", count: 5 },
    ],
  },
];

export function Demo() {
  const [picked, setPicked] = useState("nothing");
  const [filters, setFilters] = useState<FilterValue>({});
  return (
    <div className="flex gap-6 p-6">
      <div className="flex h-72 overflow-hidden rounded-card border border-border">
        <SidebarProvider>
          <Sidebar aria-label="Smoke navigation">
            <SidebarHeader>
              <SidebarToggle />
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup label="Workspace">
                <SidebarItem href="#home" isActive>
                  Home
                </SidebarItem>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
        </SidebarProvider>
      </div>
      <div className="flex flex-col items-start gap-4">
        <Button data-testid="primary-button">Save changes</Button>
        <MenuTrigger>
          <Button variant="outline">Open menu</Button>
          <Menu aria-label="Smoke menu" onAction={(key) => setPicked(String(key))}>
            <MenuItem id="alpha">Alpha</MenuItem>
            <MenuItem id="beta">Beta</MenuItem>
          </Menu>
        </MenuTrigger>
        <p data-testid="picked">picked: {picked}</p>
        <FilterBar fields={FIELDS} value={filters} onChange={setFilters} />
        <div data-testid="probe-primary" style={{ width: 8, height: 8, background: "var(--primary)" }} />
        <div data-testid="probe-background" style={{ width: 8, height: 8, background: "var(--background)" }} />
      </div>
    </div>
  );
}
