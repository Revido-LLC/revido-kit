"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { createKitMessageFormatter, type KitMessageFormatter } from "../../lib/messages";
import { Children, Fragment, cloneElement, isValidElement, useLayoutEffect, useState, type ReactElement, type ReactNode, type RefObject } from "react";
import { Focusable } from "react-aria-components";
import { Button } from "../button/button";
import { Avatar } from "../avatar/avatar";
import type { Option, OptionLeading, OptionSection } from "../option/option";
import { OptionLeadingContent } from "../option/option-item-content";
import { ProgressPill } from "../progress-pill/progress-pill";
import { PropertySelect, type PropertySelectProps } from "../property/property-select";
import { PropertyValue, type PropertyValueProps } from "../property/property-value";
import { StatusIcon, type StatusIconProps } from "../status-icon/status-icon";
import { Tooltip } from "../tooltip/tooltip";

type NodeProps = { children?: ReactNode; role?: string; "aria-valuenow"?: number; "aria-label"?: string };

function nodes(value: ReactNode): ReactNode[] {
  return Children.toArray(value).flatMap((node) => isValidElement<NodeProps>(node) && node.type === Fragment ? nodes(node.props.children) : [node]);
}

function text(value: ReactNode): string {
  return nodes(value).map((node) => typeof node === "string" || typeof node === "number" ? String(node) : isValidElement<NodeProps>(node) ? text(node.props.children) : "").join("");
}

function options(values: Array<Option | OptionSection>): Option[] {
  return values.flatMap((value) => "options" in value ? value.options : [value]);
}

/** Normalize Kit visuals and property controls supplied through the row's composition slots. */
export function workItemColumns(leading: ReactNode | OptionLeading, metadata: ReactNode, actions: ReactNode, item?: object, t: KitMessageFormatter = createKitMessageFormatter()) {
  const columns: Record<"estimate" | "status" | "assignee" | "priority", ReactNode> = { estimate: null, status: null, assignee: null, priority: null };
  const rest = { leading: [] as ReactNode[], metadata: [] as ReactNode[], actions: [] as ReactNode[] };
  let progress: number | undefined;
  let progressLabel = t("Progress");
  let category: string | undefined;
  const visual = typeof leading === "object" && leading !== null && "kind" in leading
    ? <OptionLeadingContent leading={leading as OptionLeading} /> : leading as ReactNode;

  for (const source of ["leading", "metadata", "actions"] as const) {
    for (const node of nodes(source === "leading" ? visual : source === "metadata" ? metadata : actions)) {
      if (!isValidElement<NodeProps>(node)) { rest[source].push(node); continue; }
      if (node.type === ProgressPill || node.props.role === "progressbar") {
        const props = node.props as NodeProps & { value?: number; label?: string };
        progress = props.value ?? props["aria-valuenow"];
        progressLabel = props.label ?? props["aria-label"] ?? t("Progress");
      } else if (node.type === PropertySelect) {
        const element = node as ReactElement<PropertySelectProps>;
        const selected = options(element.props.options).find((option) => option.id === element.props.value)?.leading;
        const kind = selected?.kind;
        const label = element.props.label.toLowerCase();
        const column = kind === "status" || /\bstatus$/.test(label) ? "status"
          : kind === "avatar" || /\bassignee$/.test(label) ? "assignee"
            : kind === "priority" || /\bpriority$/.test(label) ? "priority" : null;
        if (column) columns[column] = element;
        else rest[source].push(node);
        if (selected?.kind === "status") category = selected.category;
      } else if (node.type === StatusIcon) {
        columns.status = node;
        category = (node.props as StatusIconProps).category;
      } else if (node.type === OptionLeadingContent && "leading" in node.props) {
        const semantic = node.props.leading as OptionLeading;
        if (semantic.kind === "status") { columns.status = node; category = semantic.category; }
        else rest[source].push(node);
      } else if (node.type === Avatar) {
        columns.assignee = node;
      } else if (node.type === PropertyValue && (node.props as PropertyValueProps).leading?.kind === "priority") {
        const props = node.props as PropertyValueProps;
        columns.priority = <Tooltip content={props.children}><Button variant="ghost" size="icon-xs" aria-label={t("Priority: {label}", { label: text(props.children) })}><OptionLeadingContent leading={props.leading!} /></Button></Tooltip>;
      } else if (source === "metadata" && /\bSP\b/.test(text(node))) {
        columns.estimate = node;
      } else {
        rest[source].push(node);
      }
    }
  }

  // Older estimate compositions omit falsy values. Recover an explicit zero
  // from estimate-bearing records, while null/absent measurements stay blank.
  if (columns.estimate == null && item) {
    const record = item as Record<string, unknown>;
    const estimates = ["estimated_units", "estimated_min_units", "estimated_max_units"]
      .filter((key) => Object.hasOwn(record, key)).map((key) => record[key]).filter((value) => value != null);
    if (estimates.length > 0 && estimates.every((value) => value === 0)) columns.estimate = <span aria-label={t("Estimate: 0 story points")}>{t("0 SP")}</span>;
  }

  // Completion already has a check/cancel glyph; only partial active progress adds information.
  const visibleProgress = progress != null && Number.isFinite(progress) && progress > 0 && progress < 100 && category !== "done" && category !== "cancelled" ? progress : undefined;
  if (visibleProgress !== undefined && isValidElement(columns.status)) {
    if (columns.status.type === PropertySelect) {
      const element = columns.status as ReactElement<PropertySelectProps>;
      const withProgress = (option: Option): Option => option.id === element.props.value && option.leading?.kind === "status"
        ? { ...option, leading: { ...option.leading, progress: visibleProgress / 100 } } : option;
      columns.status = cloneElement(element, { options: element.props.options.map((option) => "options" in option ? { ...option, options: option.options.map(withProgress) } : withProgress(option)) });
    } else if (columns.status.type === StatusIcon) {
      columns.status = cloneElement(columns.status as ReactElement<StatusIconProps>, { progress: visibleProgress / 100 });
    } else if (columns.status.type === OptionLeadingContent) {
      const element = columns.status as ReactElement<{ leading: OptionLeading }>;
      if (element.props.leading.kind === "status") columns.status = cloneElement(element, { leading: { ...element.props.leading, progress: visibleProgress / 100 } });
    }
  }
  return { columns, rest, progress: visibleProgress, progressLabel };
}

/** Five fixed trailing tracks; empty cells retain width and never reserve hover controls. */
export function WorkItemColumns({ value }: { value: ReturnType<typeof workItemColumns> }) {
  const t = useKitMessages();
  const { columns, progress, progressLabel } = value;
  return <div data-slot="work-item-columns" className="contents text-end text-2xs tabular-nums text-foreground-tertiary">
    <div data-work-item-column="estimate" style={{ gridColumn: 3, gridRow: "var(--work-item-metadata-row)" }} className="flex w-(--size-step-16) shrink-0 items-center justify-end whitespace-nowrap">{columns.estimate}</div>
    <div data-work-item-column="progress" style={{ gridColumn: 4, gridRow: "var(--work-item-metadata-row)" }} className="flex w-(--size-step-7) shrink-0 items-center justify-end">
      {progress !== undefined ? <Tooltip content={t("Progress · {progress}%", { progress })}><Focusable><span tabIndex={0} role="progressbar" aria-label={progressLabel} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="text-2xs tabular-nums text-foreground-tertiary outline-none focus-visible:ring-3 focus-visible:ring-ring/35">{progress}%</span></Focusable></Tooltip> : null}
    </div>
    <div data-slot="work-item-actions" className="contents">
    <div data-work-item-column="status" style={{ gridColumn: 5, gridRow: "var(--work-item-metadata-row)" }} className="flex size-(--size-step-6) shrink-0 items-center justify-end">{columns.status}</div>
    <div data-work-item-column="assignee" style={{ gridColumn: 6, gridRow: "var(--work-item-metadata-row)" }} className="flex size-(--size-step-6) shrink-0 items-center justify-end">{columns.assignee}</div>
    <div data-work-item-column="priority" style={{ gridColumn: 7, gridRow: "var(--work-item-metadata-row)" }} className="flex size-(--size-step-6) shrink-0 items-center justify-end">{columns.priority}</div>
    </div>
  </div>;
}

/** Keep opaque app compositions in the same tracks using rendered Kit semantics. */
export function useWorkItemColumnLayout(ref: RefObject<HTMLDivElement | null>) {
  const [renderedCategory, setRenderedCategory] = useState<string | null>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const content = root.querySelector<HTMLElement>('[data-slot="work-item-row-content"]');
    if (!content) return;
    const layout = () => {
      const category = root.querySelector('[data-slot="status-icon"]')?.getAttribute("data-category") ?? null;
      setRenderedCategory(category);
      const progress = root.querySelector<HTMLElement>('[data-work-item-column="progress"] [role="progressbar"]');
      if (progress) {
        const value = Number(progress.getAttribute("aria-valuenow"));
        const glyph = root.querySelector<HTMLElement>('[data-slot="status-icon"]');
        if (glyph && category !== "done" && category !== "cancelled") glyph.style.setProperty("--status-progress", String(value / 100));
      }
      // Components supplied as ReactNode may hide their Kit controls behind
      // hooks. Flatten only layout ancestors; never reparent React-owned DOM.
      for (const cell of root.querySelectorAll<HTMLElement>("[data-work-item-column]")) cell.style.removeProperty("display");
      const place = (node: HTMLElement, name: "estimate" | "status" | "assignee" | "priority") => {
        if (node.closest('[data-work-item-column]')) return;
        let parent = node.parentElement;
        while (parent && parent !== content) {
          parent.style.display = "contents";
          parent = parent.parentElement;
        }
        node.style.gridColumn = String({ estimate: 3, status: 5, assignee: 6, priority: 7 }[name]);
        node.style.gridRow = "var(--work-item-metadata-row)";
        node.style.justifySelf = "end";
        const placeholder = root.querySelector<HTMLElement>(`[data-work-item-column="${name}"]`);
        if (placeholder) placeholder.style.display = "none";
      };
      for (const property of root.querySelectorAll<HTMLElement>('[data-slot="property-select"][data-presentation="icon"]')) {
        const button = property.querySelector<HTMLElement>("button");
        const label = button?.getAttribute("aria-label")?.split(":")[0]?.toLowerCase() ?? "";
        const name = /\bstatus$/.test(label) ? "status" : /\bpriority$/.test(label) ? "priority" : /\bassignee$/.test(label) ? "assignee" : null;
        if (name && button) place(button, name);
      }
      for (const visual of root.querySelectorAll<HTMLElement>('[data-slot="status-icon"], [data-slot="avatar"], [data-slot="priority-icon"]')) {
        if (visual.closest('[data-slot="property-select"]')) continue;
        const name = visual.dataset.slot === "status-icon" ? "status" : visual.dataset.slot === "avatar" ? "assignee" : "priority";
        place(visual.closest<HTMLElement>('[data-slot="property-value"]') ?? visual, name);
      }
      const extra = root.querySelector<HTMLElement>('[data-slot="work-item-extra-metadata"]');
      const estimates = Array.from(extra?.querySelectorAll<HTMLElement>("span") ?? []).filter((node) =>
        /\bSP$/.test(node.textContent?.trim() ?? "") && !node.closest(".sr-only") && !node.querySelector('[data-slot="avatar"], [role="progressbar"]')
      );
      for (const estimate of estimates.filter((node) => !estimates.includes(node.parentElement!))) place(estimate, "estimate");
    };
    layout();
    const observer = new MutationObserver(layout);
    observer.observe(content, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-category", "aria-label", "aria-valuenow"] });
    return () => observer.disconnect();
  }, [ref]);
  return renderedCategory;
}
