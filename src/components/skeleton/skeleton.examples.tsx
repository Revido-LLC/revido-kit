"use client";

import { defineExamples } from "../../lib/examples";
import { Skeleton } from "./skeleton";

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <div role="status" aria-label="Loading task" className="flex h-row w-full items-center gap-3">
        <Skeleton className="size-(--size-step-5) rounded-pill" />
        <Skeleton className="h-(--size-step-3-5) flex-1" />
        <Skeleton className="h-(--size-step-3-5) w-(--size-step-12)" />
      </div>
    ),
    component: "Skeleton",
    keyboard: ["The loading placeholder adds no focus stop or keyboard action."],
    category: "feedback",
    status: "stable",
    description: "Layout-shaped pulsing placeholder for loading content; still under reduced motion.",
    whenToUse: ["Page, panel and list loading — shape it like the content that will appear."],
    whenNotToUse: [
      "Inside buttons — Button `loading` shows a spinner.",
      "Errors or empty results — show the error or empty state.",
    ],
    tokens: ["background-active", "radius-control"],
    related: ["Spinner", "Card"],
    controls: {
      variant: { type: "select", options: ["list", "conversations", "table", "card", "stat"], default: "list" },
      rows: { type: "number", default: 3, min: 1, max: 8 },
    },
    playground: ({ variant, rows }) => <div role="status" aria-label="Loading content" className="w-(--size-step-96) max-w-full"><Skeleton variant={variant as "list" | "conversations" | "table" | "card" | "stat"} rows={rows} /></div>,
  },
  [
    {
      name: "List rows",
      description: "Match the row height (36px) and the avatar/title layout of the real list.",
      render: () => <div role="status" aria-label="Loading tasks" className="w-(--size-step-96) max-w-full"><Skeleton variant="list" rows={3} /></div>,
      code: `<div role="status" aria-label="Loading tasks">
  <Skeleton variant="list" rows={3} />
</div>`,
    },
    {
      name: "Conversations",
      description: "Stands in for ConversationRow while an inbox loads, with the same height, avatar and spacing.",
      render: () => <div role="status" aria-label="Loading conversations" className="w-(--size-step-96) max-w-full"><Skeleton variant="conversations" rows={3} /></div>,
      code: `<div role="status" aria-label="Loading conversations">
  <Skeleton variant="conversations" rows={6} />
</div>`,
    },
    {
      name: "Card",
      description: "Shows card with Skeleton. Use it for page, panel and list loading — shape it like the content that will appear.",
      render: () => <Skeleton variant="card" className="w-(--size-step-96) max-w-full" />,
      code: '<Skeleton variant="card" />',
    },
    {
      name: "Table rows",
      description: "A shared header and four cells per row. DataTable loading retains the real column geometry.",
      render: () => <Skeleton variant="table" rows={3} columns={4} className="w-(--size-step-96) max-w-full" />,
      code: '<Skeleton variant="table" rows={3} columns={4} />',
    },
    {
      name: "Stat",
      description: "Shows stat with Skeleton. Use it for page, panel and list loading — shape it like the content that will appear.",
      render: () => <Skeleton variant="stat" className="w-(--size-step-96) max-w-full" />,
      code: '<Skeleton variant="stat" />',
    },
  ],
);
