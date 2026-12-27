"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Breadcrumbs } from "./breadcrumbs";

function InPlaceDemo() {
  const [record, setRecord] = useState("ACME-8");
  return <Breadcrumbs items={[
    { label: "Acme", href: "/projects/acme" },
    ...(record === "ACME-8" ? [{ label: "Messaging", onAction: () => setRecord("Messaging") }] : []),
    { label: record },
  ]} />;
}

const TRAIL = [
  { label: "Clients", href: "/clients" },
  { label: "Acme", href: "/clients/acme" },
  { label: "Projects", href: "/clients/acme/projects" },
  { label: "Website redesign", href: "/projects/42" },
  { label: "Tasks", href: "/projects/42/tasks" },
  { label: "REV-128" },
];

export const { meta, examples } = defineExamples(
  {
    component: "Breadcrumbs",
    category: "navigation",
    status: "stable",
    description: "Hierarchy trail with links or in-place parent actions; the middle of long trails collapses into a … menu.",
    whenToUse: ["The 44px page top bar of nested pages (client → project → task).", "Parent navigation within a record drawer using onAction."],
    whenNotToUse: ["Steps of a flow — use a stepper.", "Sibling views — use Tabs."],
    keyboard: ["Tab — move between crumbs", "Enter — follow or act in place", "Enter on … — open hidden crumbs"],
    tokens: ["foreground", "foreground-tertiary", "foreground-quaternary"],
    related: ["Link", "Menu"],
    preview: () => <Breadcrumbs items={[{ label: "Acme", href: "/projects/acme" }, { label: "Tasks", href: "/projects/acme/tasks" }, { label: "REV-8" }]} />,
    controls: { depth: { type: "number", default: 3, min: 1, max: 6 } },
    playground: ({ depth }) => <Breadcrumbs items={[...TRAIL.slice(0, Math.max(1, depth) - 1), TRAIL.at(-1)!]} />,
  },
  [
    {
      name: "Short trail",
      description: "Shows short trail with Breadcrumbs. Use it for the 44px page top bar of nested pages (client → project → task).",
      render: () => <Breadcrumbs items={[TRAIL[3]!, TRAIL[4]!, TRAIL[5]!]} />,
      code: `<Breadcrumbs
  items={[
    { label: "Website redesign", href: "/projects/42" },
    { label: "Tasks", href: "/projects/42/tasks" },
    { label: "REV-128" },
  ]}
/>`,
    },
    {
      name: "Collapsed",
      description: "More than 4 items: first, …, and the last two.",
      render: () => <Breadcrumbs items={TRAIL} />,
      code: `<Breadcrumbs items={trail} maxItems={4} />`,
    },
    {
      name: "Large",
      description: "`size=\"large\"` sets the whole trail to the page-title size. `medium` sits between that and the compact default. PageBar passes its `titleSize` on.",
      render: () => <Breadcrumbs size="large" items={[TRAIL[3]!, TRAIL[4]!, TRAIL[5]!]} />,
      code: `<Breadcrumbs size="large" items={trail} />`,
    },
    {
      name: "In-place parent record",
      description: "Open a parent in the current drawer through onAction, without changing the route.",
      render: () => <InPlaceDemo />,
      code: `<Breadcrumbs items={[
  { label: "Acme", href: "/projects/acme" },
  { label: "Messaging", onAction: () => openFeature(featureId) },
  { label: "ACME-8" },
]} />`,
    },
  ],
);
