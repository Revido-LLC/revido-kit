"use client";

import { defineExamples } from "../../lib/examples";
import { Label } from "../label/label";
import { Link } from "./link";

const VARIANTS = ["default", "subtle"] as const;

export const { meta, examples } = defineExamples(
  {
    preview: () => <Link href="/projects">Open projects</Link>,
    component: "Link",
    category: "navigation",
    status: "stable",
    description: "Inline text link through the Kit router; external URLs open in a new tab with ↗.",
    whenToUse: ["Navigation inside text, tables and metadata.", "Links to external docs or client sites."],
    whenNotToUse: ["Actions — use Button.", "Navigation that should look like a button — use <Button href>."],
    keyboard: ["Tab — focus", "Enter — follow"],
    tokens: ["primary-text", "foreground-secondary", "ring"],
    related: ["Button", "Breadcrumbs"],
    controls: {
      variant: { type: "select", options: VARIANTS, default: "default" },
      href: { type: "text", default: "/projects" },
    },
    playground: ({ variant, href }) => (
      <Link variant={variant as (typeof VARIANTS)[number]} href={href}>
        Open projects
      </Link>
    ),
  },
  [
    {
      name: "Variants",
      description: "Shows variants with Link. Use it for navigation inside text, tables and metadata.",
      render: () => (
        <p className="text-body text-foreground">
          Assigned to <Link href="/team/ana">Ana</Link> in{" "}
          <Link variant="subtle" href="/projects/42">
            Website redesign
          </Link>
          .
        </p>
      ),
      code: `<Link href="/team/ana">Ana</Link>
<Link variant="subtle" href="/projects/42">Website redesign</Link>`,
    },
    {
      name: "External",
      description: "Absolute URLs get target=_blank, rel=noopener noreferrer and ↗.",
      render: () => <Link href="https://react-spectrum.adobe.com/react-aria/">React Aria docs</Link>,
      code: `<Link href="https://react-spectrum.adobe.com/react-aria/">React Aria docs</Link>`,
    },
    {
      name: "Label size",
      description: "`size=\"label\"` matches <Label>, so a link can sit inline next to a field label.",
      render: () => (
        <div className="flex items-center gap-2">
          <Label htmlFor="example-password">Password</Label>
          <Link size="label" href="/forgot-password">
            Forgot password?
          </Link>
        </div>
      ),
      code: `<Label htmlFor="password">Password</Label>
<Link size="label" href="/forgot-password">Forgot password?</Link>`,
    },
  ],
);
