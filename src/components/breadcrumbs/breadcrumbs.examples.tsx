import { defineExamples } from "../../lib/examples";
import { Breadcrumbs } from "./breadcrumbs";

const TRAIL = [
  { label: "Clients", href: "/dash/clients" },
  { label: "Acme", href: "/dash/clients/acme" },
  { label: "Projects", href: "/dash/clients/acme/projects" },
  { label: "Website redesign", href: "/dash/projects/42" },
  { label: "Tasks", href: "/dash/projects/42/tasks" },
  { label: "REV-128" },
];

export const { meta, examples } = defineExamples(
  {
    component: "Breadcrumbs",
    category: "navigation",
    status: "beta",
    description: "Hierarchy trail for the page top bar; the middle of long trails collapses into a … menu.",
    whenToUse: ["The 44px page top bar of nested pages (client → project → task)."],
    whenNotToUse: ["Steps of a flow — use a stepper.", "Sibling views — use Tabs."],
    keyboard: ["Tab — move between crumbs", "Enter — follow", "Enter on … — open hidden crumbs"],
    tokens: ["foreground", "foreground-tertiary", "foreground-quaternary"],
    related: ["Link", "Menu"],
    controls: { depth: { type: "number", default: 3, min: 1, max: 6 } },
    playground: ({ depth }) => <Breadcrumbs items={[...TRAIL.slice(0, Math.max(1, depth) - 1), TRAIL.at(-1)!]} />,
  },
  [
    {
      name: "Short trail",
      render: () => <Breadcrumbs items={[TRAIL[3]!, TRAIL[4]!, TRAIL[5]!]} />,
      code: `<Breadcrumbs
  items={[
    { label: "Website redesign", href: "/dash/projects/42" },
    { label: "Tasks", href: "/dash/projects/42/tasks" },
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
  ],
);
