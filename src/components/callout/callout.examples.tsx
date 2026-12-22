"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { getChecklistSummary } from "./checklist-summary";
import { Callout, type CalloutLayout, type CalloutTone } from "./callout";
import { Checklist, ChecklistProgress, type ChecklistItem } from "./checklist";

const TONES = ["neutral", "info", "success", "warning", "danger"] as const;
const transitionItems: ChecklistItem[] = [
  { id: "loom", label: "Video walkthrough", state: "done" },
  { id: "preview", label: "Preview link", state: "missing", actionLabel: "Add", onAction: () => {} },
  { id: "criteria", label: "Acceptance criteria", state: "done" },
  { id: "evidence", label: "Evidence", state: "blocked", actionLabel: "Add", onAction: () => {} },
  { id: "qa", label: "QA", state: "done" },
  { id: "notes", label: "Release notes", state: "optional" },
];

function DismissibleMessage() {
  const [visible, setVisible] = useState(true);
  return visible ? <Callout tone="info" title="A new preview is available" onDismiss={() => setVisible(false)} actions={<><Button variant="secondary" size="sm" onPress={() => setVisible(false)}>Later</Button><Button size="sm" href="https://example.com">Open preview</Button></>}>Review the latest changes before starting QA.</Callout> : <Button variant="outline" size="sm" onPress={() => setVisible(true)}>Show message</Button>;
}

export const { meta, examples } = defineExamples({
  component: "Callout", category: "feedback", status: "stable",
  description: "Inline contextual feedback: set tone, optional title, and description or children. Place follow-up controls in actions; nest Checklist with items for completion requirements.",
  whenToUse: ["Explain a recoverable issue or contextual status in a page or record drawer.", "A one-line page notice with actions (impersonation, maintenance, read-only mode): layout=\"banner\".", "Explain completion requirements with Checklist items and actions; bind onDismiss when the message can be cleared."],
  whenNotToUse: ["Transient feedback: use Toaster.", "An interrupting confirmation: use AlertDialog.", "User-owned toggles: use Checkbox instead of Checklist."],
  keyboard: ["Tab — focus actions and dismiss.", "Enter / Space — toggle details, done groups and actions; Enter — follow links."],
  tokens: ["background-canvas", "info-subtle", "success-subtle", "warning-subtle", "destructive-subtle", "foreground-secondary", "radius-card"],
  related: ["Button", "RecordDrawer", "AlertDialog", "Toaster"],
  subcomponents: ["Checklist", "ChecklistProgress"],
  preview: () => <Callout tone="success" density="compact" title="Preview saved." />,
  controls: {
    tone: { type: "select", options: TONES, default: "warning" },
    density: { type: "select", options: ["default", "compact"], default: "default" },
    layout: { type: "select", options: ["stack", "banner"], default: "stack" },
    title: { type: "text", default: "Transition requirements" },
  },
  playground: ({ tone, density, layout, title }) => <Callout tone={tone as CalloutTone} density={density as "default" | "compact"} layout={layout as CalloutLayout} title={title}>Complete the required fields to continue.</Callout>,
}, [
  { name: "Tones",
  description: "Compares the semantic tones of Callout. Use it to explain a recoverable issue or contextual status in a page or record drawer.", render: () => <ExampleMatrix label="Callout tones" rows={TONES} columns={["Message"] as const}
    renderCell={(tone) => <Callout className="w-(--size-step-80)" tone={tone} title={{ neutral: "Project context", info: "Preview available", success: "Ready for review", warning: "Requirements missing", danger: "Could not save" }[tone]}>The message stays readable in light and dark themes.</Callout>} />, code: '<Callout tone="warning" title="Requirements missing">Complete the handoff to continue.</Callout>' },
  { name: "Without title · compact",
  description: "Shows without title · compact with Callout. Use it to explain a recoverable issue or contextual status in a page or record drawer.", render: () => <Callout tone="success" density="compact" description="Preview link saved." />, code: '<Callout tone="success" density="compact" description="Preview link saved." />' },
  { name: "Actions and dismiss",
  description: "Shows actions and dismiss with Callout. Use it to explain a recoverable issue or contextual status in a page or record drawer.", render: () => <DismissibleMessage />, code: '<Callout tone="info" title="Preview available" onDismiss={dismiss} actions={<Button href={previewUrl}>Open preview</Button>}>Review the latest changes.</Callout>' },
  { name: "Title only · even padding",
  description: "A callout with no controls pads its text equally on all four sides; a description sits a small gap under the title. Controls (actions, toggle, dismiss, summary) bring back the control-height row so the text lines up with them.", render: () => <div className="flex flex-col gap-3"><Callout className="w-(--size-step-80)" tone="info" title="We plan this shipment with the carrier." /><Callout className="w-(--size-step-80)" tone="info" title="We plan this shipment with the carrier.">You will see the label here once it is booked.</Callout></div>, code: '<Callout tone="info" title="We plan this shipment with the carrier." />' },
  { name: "Long title in a narrow container", description: "Titles wrap rather than truncate. Below the sm container width the actions move to their own line under the title, primary last.", render: () => <div className="flex flex-col gap-3">{["w-(--size-step-80)", "w-full max-w-3xl"].map((width) => <Callout key={width} className={width} tone="warning" density="compact" title="Classify this report as a bug or new scope before it is assigned to the team" actions={<><Button variant="secondary" size="sm">Not now</Button><Button size="sm">Review</Button></>} />)}</div>, code: '<Callout tone="warning" density="compact" title="Classify this report as a bug or new scope before it is assigned to the team" actions={<><Button variant="secondary" size="sm">Not now</Button><Button size="sm">Review</Button></>} />' },
  { name: "Narrow container with every control", description: "Actions, details toggle and dismiss stay in one group in reading order; below the sm container width the group takes its own line under the title.", render: () => <Callout className="w-(--size-step-80)" tone="warning" density="compact" collapsible onDismiss={() => {}} title="Classify this report as a bug or new scope before it is assigned to the team" actions={<><Button variant="secondary" size="sm">Not now</Button><Button size="sm">Review</Button></>}>Bugs go to the repair queue; new scope goes to the next estimate.</Callout>, code: '<Callout tone="warning" density="compact" collapsible onDismiss={dismiss} title="Classify this report as a bug or new scope before it is assigned to the team" actions={<><Button variant="secondary" size="sm">Not now</Button><Button size="sm">Review</Button></>}>Bugs go to the repair queue.</Callout>' },
  { name: "Banner layout", description: "A one-line page notice: icon, title and summary badge together at the start, actions and the details toggle grouped at the end, all vertically centred. Expanded details align with the title. In a narrow container the controls wrap below.", render: () => <div className="flex flex-col gap-3">{["w-full max-w-3xl", "w-(--size-step-80)"].map((width) => <Callout key={width} className={width} layout="banner" tone="warning" density="compact" collapsible defaultExpanded={width !== "w-full max-w-3xl"} title="You are viewing the portal as Petra de Vries (Bakkerij De Vries)" summary={<Badge size="sm">View only</Badge>} description="Changes are blocked until you allow them; every action is logged under your staff account." actions={<><Button variant="outline" size="sm">Allow changes</Button><Button size="sm">Back to customers</Button></>} />)}</div>, code: '<Callout layout="banner" tone="warning" density="compact" collapsible title="You are viewing the portal as Petra de Vries" summary={<Badge size="sm">View only</Badge>} description="Changes are blocked until you allow them." actions={<><Button variant="outline" size="sm">Allow changes</Button><Button size="sm">Back to customers</Button></>} />' },
  ...[false, true].map((expanded) => ({
    name: `Transition requirements · ${expanded ? "expanded" : "collapsed"}`,
    description: expanded
      ? "Shows the full requirements checklist for a transition. Use it when reviewers need to inspect each missing or completed item."
      : "Shows the collapsed requirement summary for a transition. Use it when a compact callout should preserve access to the full checklist.",
    render: () => <Callout tone="warning" density="compact" collapsible defaultExpanded={expanded} title="Ready for QA Review — 2 to go" summary={({ isExpanded, setExpanded }) => <><ChecklistProgress {...getChecklistSummary(transitionItems)} />{!isExpanded ? <Checklist variant="compact" items={transitionItems} onShowAll={() => setExpanded(true)} /> : null}</>}><Checklist items={transitionItems} grouped /></Callout>,
    code: `<Callout tone="warning" collapsible defaultExpanded={${expanded}} title="Ready for QA Review — 2 to go" summary={<ChecklistProgress {...getChecklistSummary(requirements)} />}>\n  <Checklist items={requirements} grouped />\n</Callout>`,
  })),
  {
      name: "Checklist before launch",
      description: "Show what is done and what is missing, and give each open item an href to the place where it gets fixed.",
      render: () => (
        <Checklist
          items={[
            { id: "criteria", label: "Acceptance criteria", state: "done" },
            { id: "review", label: "Client review", state: "done" },
            { id: "preview", label: "Preview link", state: "missing", href: "/preview" },
          ]}
        />
      ),
      code: `<Checklist
  items={[
    { id: "criteria", label: "Acceptance criteria", state: "done" },
    { id: "review", label: "Client review", state: "done" },
    { id: "preview", label: "Preview link", state: "missing", href: "/preview" },
  ]}
/>`,
    },
  {
      name: "Launch readiness count",
      description: "Show how many requirements are met when the full list does not fit; getChecklistSummary(items) returns both numbers.",
      render: () => <ChecklistProgress done={2} total={3} />,
      code: `<ChecklistProgress done={2} total={3} />`,
    },
]);
