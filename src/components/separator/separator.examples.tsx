"use client";

import { defineExamples } from "../../lib/examples";
import { Separator } from "./separator";

const ORIENTATIONS = ["horizontal", "vertical"] as const;

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <div className="flex h-(--size-step-6) items-center gap-3 text-body text-foreground-secondary">
        <span>Filter</span><Separator orientation="vertical" /><span>Display</span>
      </div>
    ),
    component: "Separator",
    keyboard: ["The separator adds no focus stop or keyboard action."],
    category: "layout",
    status: "beta",
    description: "A 1px legible rule between groups of content, horizontal or vertical.",
    whenToUse: ["Between sections inside a card, panel or menu.", "Between toolbar groups (vertical)."],
    whenNotToUse: ["Page-level structure — use spacing and surfaces.", "Around every list row — rows have their own dividers."],
    tokens: ["border-strong"],
    related: ["Card"],
    controls: { orientation: { type: "select", options: ORIENTATIONS, default: "horizontal" } },
    playground: ({ orientation }) => (
      <div className={orientation === "vertical" ? "flex h-(--size-step-8) items-center gap-3 text-body" : "flex w-(--size-step-64) flex-col gap-3 text-body"}>
        <span>Above</span>
        <Separator orientation={orientation as (typeof ORIENTATIONS)[number]} />
        <span>Below</span>
      </div>
    ),
  },
  [
    {
      name: "Horizontal",
      description: "Shows horizontal with Separator. Use it for between sections inside a card, panel or menu.",
      render: () => (
        <div className="flex w-(--size-step-64) flex-col gap-3 text-body">
          <span>Details</span>
          <Separator />
          <span>Activity</span>
        </div>
      ),
      code: `<Separator />`,
    },
    {
      name: "Vertical in a toolbar",
      description: "Shows vertical in a toolbar with Separator. Use it for between sections inside a card, panel or menu.",
      render: () => (
        <div className="flex h-(--size-step-6) items-center gap-3 text-body text-foreground-secondary">
          <span>Filter</span>
          <Separator orientation="vertical" />
          <span>Display</span>
        </div>
      ),
      code: `<Separator orientation="vertical" />`,
    },
  ],
);
