"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { CollapsibleCard } from "./collapsible-card";

function ControlledExample() {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex justify-end">
        <Button size="sm" variant="outline" onPress={() => setExpanded((prev) => !prev)}>
          {expanded ? "Collapse externally" : "Expand externally"}
        </Button>
      </div>
      <CollapsibleCard
        title="Controlled section"
        description="State is owned by the parent view."
        isExpanded={expanded}
        onExpandedChange={setExpanded}
      >
        <p className="text-body text-foreground-secondary">
          Parent controls and the header chevron stay in sync.
        </p>
      </CollapsibleCard>
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "CollapsibleCard",
    category: "layout",
    status: "beta",
    description:
      "Card with a trailing header chevron that expands or collapses its body, optionally persisting state per viewer.",
    whenToUse: [
      "Dashboard or detail sections that start open but can be tucked away to reduce vertical scroll.",
      "Secondary settings or checklists where a header summary badge communicates status while collapsed.",
    ],
    whenNotToUse: [
      "Inline text disclosure without a card surface — use Disclosure.",
      "Contextual alerts or requirement banners — use Callout with collapsible.",
    ],
    keyboard: [
      "Tab — focus the header toggle button (and body controls when expanded)",
      "Enter / Space — expand or collapse the card body",
    ],
    tokens: [
      "card",
      "card-foreground",
      "border",
      "border-subtle",
      "foreground-tertiary",
      "radius-card",
    ],
    related: ["Card", "Disclosure", "Callout"],
    preview: () => (
      <CollapsibleCard
        title="Billing cycle"
        description="October 2026"
        summary={<Badge size="sm" variant="soft" tone="success">On track</Badge>}
        className="w-full"
      >
        <p className="text-body text-foreground-secondary">
          4 invoices issued · €38,400 collected.
        </p>
      </CollapsibleCard>
    ),
    controls: {
      title: { type: "text", default: "Monthly breakdown" },
      titleSize: { type: "select", options: ["default", "large"], default: "default" },
      divided: { type: "boolean", default: true },
    },
    playground: ({ title, titleSize, divided }) => (
      <CollapsibleCard
        title={title}
        description="Updated 5 minutes ago"
        titleSize={titleSize as "default" | "large"}
        divided={Boolean(divided)}
        className="w-full max-w-md"
      >
        <p className="text-body text-foreground-secondary">
          Body content unmounts when collapsed so hidden controls leave the tab order.
        </p>
      </CollapsibleCard>
    ),
  },
  [
    {
      name: "With summary badge",
      description: "Places a concise status chip beside the trailing chevron so key context stays visible when collapsed.",
      render: () => (
        <CollapsibleCard
          title="QA readiness"
          description="Release 2.4"
          summary={<Badge size="sm" variant="soft" tone="info">3 of 4</Badge>}
          className="w-full max-w-md"
        >
          <p className="text-body text-foreground-secondary">
            One acceptance check remains before handoff.
          </p>
        </CollapsibleCard>
      ),
      code: `<CollapsibleCard
  title="QA readiness"
  description="Release 2.4"
  summary={<Badge size="sm" variant="soft" tone="info">3 of 4</Badge>}
>
  <p>One acceptance check remains before handoff.</p>
</CollapsibleCard>`,
    },
    {
      name: "Collapsed by default",
      description: "Starts collapsed with defaultExpanded={false} for secondary details.",
      render: () => (
        <CollapsibleCard
          title="Audit history"
          description="12 events recorded"
          defaultExpanded={false}
          className="w-full max-w-md"
        >
          <p className="text-body text-foreground-secondary">
            Approved by Ana Silva on Oct 14.
          </p>
        </CollapsibleCard>
      ),
      code: `<CollapsibleCard title="Audit history" description="12 events recorded" defaultExpanded={false}>
  <p>Approved by Ana Silva on Oct 14.</p>
</CollapsibleCard>`,
    },
    {
      name: "Controlled",
      description: "Owns expansion externally via isExpanded and onExpandedChange.",
      render: () => <ControlledExample />,
      code: `<CollapsibleCard
  title="Controlled section"
  isExpanded={expanded}
  onExpandedChange={setExpanded}
>
  <p>Parent controls and the header chevron stay in sync.</p>
</CollapsibleCard>`,
    },
    {
      name: "Billing notes",
      description: "Let people fold away reference text they only need now and then.",
      render: () => (
        <div className="w-full max-w-sm">
          <CollapsibleCard title="Billing notes" description="Harbor Studio">
            Invoices go out on the first working day of the month and are due within 30 days.
          </CollapsibleCard>
        </div>
      ),
      code: `<CollapsibleCard title="Billing notes" description="Harbor Studio">
  Invoices go out on the first working day of the month and are due within 30 days.
</CollapsibleCard>`,
    },
  ],
);
