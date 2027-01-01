"use client";

/**
 * Live demo for the view-control examples (FilterBar, SortMenu,
 * DisplayOptions, Toolbar): the full Linear-style bar driving a fixture task
 * list, so every state — active filters, a changed sort, custom display, an
 * empty result, Reset view — can be seen and tried. Not exported from the Kit.
 */
import { RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { sameView } from "../../lib/view-control";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { DisplayOptions, type DisplayValue } from "../display-options/display-options";
import { SectionHeading } from "../section-heading/section-heading";
import { SortMenu, type SortValue } from "../sort-menu/sort-menu";
import { defineStatuses, Status } from "../status";
import { StatusIcon, type StatusCategory } from "../status-icon/status-icon";
import { Toolbar, ToolbarSeparator } from "../toolbar/toolbar";
import { FilterButton, FilterChips, isFilterActive, type FilterField, type FilterValue } from "./filter-bar";

type Priority = "urgent" | "high" | "medium" | "low";
interface Task {
  id: string;
  title: string;
  status: StatusCategory;
  assignee: string;
  priority: Priority;
  points: number;
  updated: number; // days ago
}

const TASKS: Task[] = [
  { id: "REV-412", title: "Proposal PDF loses table borders", status: "in-progress", assignee: "Ana", priority: "urgent", points: 3, updated: 0 },
  { id: "REV-409", title: "Approve change requests inline", status: "todo", assignee: "Ben", priority: "high", points: 5, updated: 2 },
  { id: "REV-401", title: "Sync Xero invoices hourly", status: "in-review", assignee: "Cleo", priority: "medium", points: 2, updated: 1 },
  { id: "REV-398", title: "Weight recent website visits", status: "todo", assignee: "Ana", priority: "low", points: 3, updated: 6 },
  { id: "REV-417", title: "Remember collapsed columns", status: "in-progress", assignee: "Ben", priority: "medium", points: 2, updated: 3 },
  { id: "REV-420", title: "Link action items to tasks", status: "backlog", assignee: "Cleo", priority: "low", points: 5, updated: 9 },
  { id: "REV-388", title: "Velocity on the sprint header", status: "done", assignee: "Ana", priority: "high", points: 3, updated: 4 },
];

const STATUS_LABEL: Record<StatusCategory, string> = {
  backlog: "Backlog",
  todo: "Todo",
  "in-progress": "In progress",
  "in-review": "In review",
  done: "Done",
  cancelled: "Cancelled",
  blocked: "Blocked",
};
const STATUSES: StatusCategory[] = ["backlog", "todo", "in-progress", "in-review", "done"];
const PRIORITY_RANK: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
const PRIORITIES = defineStatuses({ urgent: { label: "Urgent", tone: "danger" }, high: { label: "High", tone: "warning" }, medium: { label: "Medium" }, low: { label: "Low" } });

const count = (pick: (t: Task) => string, value: string) => TASKS.filter((t) => pick(t) === value).length;

export const DEMO_FIELDS: FilterField[] = [
  {
    id: "status",
    label: "Status",
    icon: <StatusIcon category="in-progress" />,
    group: "Properties",
    options: STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s], icon: <StatusIcon category={s} />, count: count((t) => t.status, s) })),
  },
  {
    id: "priority",
    label: "Priority",
    group: "Properties",
    options: (["urgent", "high", "medium", "low"] as Priority[]).map((p) => ({
      value: p,
      label: p[0]!.toUpperCase() + p.slice(1),
      count: count((t) => t.priority, p),
    })),
  },
  {
    id: "assignee",
    label: "Assignee",
    group: "People",
    options: ["Ana", "Ben", "Cleo"].map((a) => ({ value: a, label: a, icon: <Avatar name={a} size="xs" />, count: count((t) => t.assignee, a) })),
  },
];

const SORT_OPTIONS = [
  { id: "updated", label: "Updated", directionLabels: ["Oldest first", "Newest first"] as [string, string] },
  { id: "priority", label: "Priority", directionLabels: ["Lowest first", "Highest first"] as [string, string] },
  { id: "points", label: "Story points" },
];
const DEFAULT_SORT: SortValue = { field: "updated", direction: "desc" };
const DEFAULT_DISPLAY: DisplayValue = { groupBy: "status", properties: ["priority", "assignee", "points"] };

export interface ViewControlsDemoProps {
  initialFilters?: FilterValue;
  initialSort?: SortValue;
  initialDisplay?: DisplayValue;
}

export function ViewControlsDemo({ initialFilters = {}, initialSort = DEFAULT_SORT, initialDisplay = DEFAULT_DISPLAY }: ViewControlsDemoProps) {
  const [filters, setFilters] = useState<FilterValue>(initialFilters);
  const [sort, setSort] = useState<SortValue>(initialSort);
  const [display, setDisplay] = useState<DisplayValue>(initialDisplay);
  const isModified =
    DEMO_FIELDS.some((f) => isFilterActive(filters[f.id])) || !sameView(sort, DEFAULT_SORT) || !sameView(display, DEFAULT_DISPLAY);

  const rows = useMemo(() => {
    const visible = TASKS.filter((task) =>
      DEMO_FIELDS.every((field) => {
        const clause = filters[field.id];
        if (!isFilterActive(clause)) return true;
        const hit = clause.values.includes(String(task[field.id as keyof Task]));
        return clause.operator === "is-not" ? !hit : hit;
      }),
    );
    const key = (t: Task) => (sort.field === "priority" ? -PRIORITY_RANK[t.priority] : sort.field === "points" ? t.points : -t.updated);
    return visible.sort((a, b) => (sort.direction === "asc" ? key(a) - key(b) : key(b) - key(a)));
  }, [filters, sort]);

  const groups = display.groupBy
    ? (display.groupBy === "status" ? STATUSES : ["Ana", "Ben", "Cleo"])
        .map((g) => ({ id: g, rows: rows.filter((t) => (display.groupBy === "status" ? t.status : t.assignee) === g) }))
        .filter((g) => display.showEmptyGroups || g.rows.length > 0)
    : [{ id: "all", rows }];
  const show = (p: string) => display.properties.includes(p);

  const resetView = () => {
    setFilters({});
    setSort(DEFAULT_SORT);
    setDisplay(DEFAULT_DISPLAY);
  };

  return (
    <div className="w-full sm:min-w-(--size-step-120) overflow-hidden rounded-card border border-border bg-background text-start">
      <div className="flex h-row items-center gap-1 border-b border-border-subtle px-2">
        <Toolbar aria-label="View controls" className="min-w-0 flex-1">
          <FilterButton fields={DEMO_FIELDS} value={filters} onChange={setFilters} />
          <SortMenu options={SORT_OPTIONS} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />
          <ToolbarSeparator />
          <DisplayOptions
            groupOptions={[{ id: "status", label: "Status" }, { id: "assignee", label: "Assignee" }]}
            properties={[{ id: "priority", label: "Priority" }, { id: "assignee", label: "Assignee" }, { id: "points", label: "Story points" }]}
            value={display}
            defaultValue={DEFAULT_DISPLAY}
            onChange={setDisplay}
          />
        </Toolbar>
        <span className="shrink-0 text-xs text-foreground-tertiary tabular-nums">
          {rows.length} of {TASKS.length}
        </span>
        {isModified ? (
          <Button variant="ghost" size="xs" onPress={resetView} className="text-foreground-tertiary">
            <RotateCcw /> Reset view
          </Button>
        ) : null}
      </div>
      <FilterChips fields={DEMO_FIELDS} value={filters} onChange={setFilters} className="border-b border-border-subtle px-2 py-1.5" />
      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <p className="text-body text-foreground-secondary">No tasks match these filters.</p>
          <Button variant="outline" size="sm" onPress={() => setFilters({})}>
            Clear filters
          </Button>
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.id} aria-label={display.groupBy ? (STATUS_LABEL[group.id as StatusCategory] ?? group.id) : "Tasks"}>
            {display.groupBy ? (
              <SectionHeading
                level={3}
                size="sm"
                count={group.rows.length}
                className="h-(--size-step-8) justify-center bg-background-sunken px-3"
                title={<span className="flex items-center gap-2">
                  {display.groupBy === "status" ? <StatusIcon category={group.id as StatusCategory} /> : <Avatar name={group.id} size="xs" />}
                  {STATUS_LABEL[group.id as StatusCategory] ?? group.id}
                </span>}
              />
            ) : null}
            {group.rows.map((t) => (
              <div key={t.id} className="flex h-row items-center gap-3 border-b border-border-subtle px-3 text-body last:border-b-0">
                <span className="w-(--size-step-16) shrink-0 text-xs text-foreground-tertiary tabular-nums">{t.id}</span>
                {display.groupBy !== "status" ? <StatusIcon category={t.status} /> : null}
                <span className="min-w-0 flex-1 truncate text-foreground">{t.title}</span>
                {show("priority") ? <Status of={PRIORITIES} value={t.priority} /> : null}
                {show("points") ? <span className="w-(--size-step-10) shrink-0 text-end text-xs text-foreground-tertiary tabular-nums">{t.points} SP</span> : null}
                {show("assignee") && display.groupBy !== "assignee" ? <Avatar name={t.assignee} size="sm" /> : null}
              </div>
            ))}
          </section>
        ))
      )}
    </div>
  );
}
