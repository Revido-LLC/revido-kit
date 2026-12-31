"use client";

import { Plus } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Card } from "../card/card";
import { PersonName } from "../person-name/person-name";
import { SECTION_HEADING_SIZES, SectionHeading, type SectionHeadingSize } from "./section-heading";

export const { meta, examples } = defineExamples(
  {
    component: "SectionHeading",
    category: "layout",
    status: "stable",
    description: "The heading above a part of a page, with its count, one line of explanation and actions in one row.",
    whenToUse: ["A part of a page or panel: Team, Open invoices, Danger zone.", "A group inside a list or panel, with size=\"sm\"."],
    whenNotToUse: ["The page's own title — use PageHeader.", "Inside a Card — use CardHeader with CardTitle.", "A part that folds — use Disclosure."],
    keyboard: ["The heading adds no focus stop; its actions come after it in the tab order."],
    tokens: ["foreground", "foreground-secondary", "foreground-tertiary"],
    related: ["PageHeader", "CardHeader", "Disclosure"],
    preview: () => <SectionHeading title="Team" count={4} actions={<Button size="sm" variant="outline">Invite</Button>} className="w-full" />,
    controls: {
      title: { type: "text", default: "Team" },
      size: { type: "select", options: SECTION_HEADING_SIZES, default: "md" },
      count: { type: "number", default: 4, min: 0, max: 200, step: 1 },
      description: { type: "text", default: "People who can open this project." },
      hasActions: { type: "boolean", default: true },
    },
    playground: ({ title, size, count, description, hasActions }) => (
      <SectionHeading title={title} size={size as SectionHeadingSize} count={count} description={description || undefined} actions={hasActions ? <Button size="sm" variant="outline">Invite</Button> : undefined} className="w-full" />
    ),
    playgroundCode: ({ title, size, count, description, hasActions }) => `<SectionHeading
  title=${JSON.stringify(title)}${size === "md" ? "" : `\n  size="${size}"`}
  count={${count}}${description ? `\n  description=${JSON.stringify(description)}` : ""}${hasActions ? '\n  actions={<Button size="sm" variant="outline">Invite</Button>}' : ""}
/>`,
  },
  [
    {
      name: "Above a list",
      description: "The parent's gap makes the space below the heading. A long title wraps, and the actions move under it when there is no room.",
      render: () => (
        <section aria-labelledby="team-heading" className="flex w-full flex-col gap-3">
          <SectionHeading headingId="team-heading" title="Team" count={2} description="People who can open this project." actions={<Button size="sm" variant="outline"><Plus aria-hidden />Invite</Button>} />
          <Card padding="md">
            <PersonName name="Ada Lovelace" description="Engineering lead" />
            <PersonName name="Grace Hopper" description="Product designer" />
          </Card>
        </section>
      ),
      code: `<section aria-labelledby="team-heading" className="flex flex-col gap-3">
  <SectionHeading headingId="team-heading" title="Team" count={people.length} description="People who can open this project."
    actions={<Button size="sm" variant="outline"><Plus aria-hidden />Invite</Button>} />
  <Card padding="md">{people.map((person) => <PersonName key={person.id} name={person.name} description={person.role} />)}</Card>
</section>`,
    },
    {
      name: "Sizes",
      description: "`lg` for the main parts of a page, `md` for a section and `sm` for a group inside a panel. `level` sets the outline and does not change the look.",
      render: () => (
        <div className="flex w-full flex-col gap-4">
          {(["lg", "md", "sm"] as const).map((size) => <SectionHeading key={size} size={size} title={size === "lg" ? "Delivery" : size === "md" ? "Open invoices" : "Assigned to you"} count={3} />)}
        </div>
      ),
      code: `<SectionHeading size="lg" title="Delivery" count={3} />
<SectionHeading title="Open invoices" count={3} level={3} />
<SectionHeading size="sm" title="Assigned to you" count={3} level={4} />`,
    },
  ],
);
