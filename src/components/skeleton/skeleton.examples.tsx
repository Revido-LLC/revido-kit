"use client";

import { defineExamples } from "../../lib/examples";
import { Skeleton } from "./skeleton";

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <div role="status" aria-label="Loading task" className="flex h-row w-full items-center gap-3">
        <Skeleton className="size-5 rounded-pill" />
        <Skeleton className="h-3.5 flex-1" />
        <Skeleton className="h-3.5 w-12" />
      </div>
    ),
    component: "Skeleton",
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
    controls: { lines: { type: "number", default: 3, min: 1, max: 8 } },
    playground: ({ lines }) => (
      <div className="flex w-72 flex-col gap-2">
        {Array.from({ length: lines }, (_, i) => (
          <Skeleton key={i} className="h-4" style={{ width: `${100 - i * 12}%` }} />
        ))}
      </div>
    ),
  },
  [
    {
      name: "List rows",
      description: "Match the row height (36px) and the avatar/title layout of the real list.",
      render: () => (
        <div className="flex w-80 flex-col">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex h-row items-center gap-3">
              <Skeleton className="size-5 rounded-pill" />
              <Skeleton className="h-3.5 flex-1" />
              <Skeleton className="h-3.5 w-16" />
            </div>
          ))}
        </div>
      ),
      code: `<div className="flex h-row items-center gap-3">
  <Skeleton className="size-5 rounded-pill" />
  <Skeleton className="h-3.5 flex-1" />
</div>`,
    },
    {
      name: "Card",
      render: () => (
        <div className="flex w-72 flex-col gap-3 rounded-card border border-border p-5">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-8 w-2/3" />
        </div>
      ),
      code: `<Skeleton className="h-4 w-1/2" />
<Skeleton className="h-8 w-2/3" />`,
    },
  ],
);
