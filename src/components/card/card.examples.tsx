import { MoreHorizontal } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Avatar, AvatarGroup } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";

const VARIANTS = ["default", "interactive"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "Card",
    category: "layout",
    status: "stable",
    description: "Surface that groups related content: 8px radius, border, soft shadow in light mode.",
    whenToUse: [
      "Dashboard widgets, settings sections and summary panels.",
      "Kanban and grid items — `variant=\"interactive\"` when the card opens something.",
    ],
    whenNotToUse: [
      "Lists of work items — use rows, not a card per item.",
      "Inside another card — flatten with a separator instead.",
      "Dialog bodies — the dialog is already a surface.",
    ],
    tokens: ["card", "card-foreground", "border", "border-strong", "shadow-card", "radius-card"],
    subcomponents: ["CardHeader", "CardTitle", "CardDescription", "CardAction", "CardContent", "CardFooter"],
    related: ["Separator", "Skeleton"],
    controls: {
      variant: { type: "select", options: VARIANTS, default: "default" },
      title: { type: "text", default: "Revenue this month" },
    },
    playground: ({ variant, title }) => (
      <Card variant={variant as (typeof VARIANTS)[number]} className="w-80 gap-4 py-5">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>Invoiced, excl. VAT</CardDescription>
        </CardHeader>
        <CardContent className="text-2xl font-semibold tabular-nums">€ 48.250</CardContent>
      </Card>
    ),
  },
  [
    {
      name: "Anatomy",
      description: "Header (title, description, action), content and footer. Parts own horizontal padding.",
      render: () => (
        <Card className="w-96 gap-4 py-5">
          <CardHeader>
            <CardTitle>Open proposals</CardTitle>
            <CardDescription>Sent in the last 30 days</CardDescription>
            <CardAction>
              <Button variant="ghost" size="icon-sm" aria-label="More">
                <MoreHorizontal />
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold tabular-nums">€ 62.000</span>
              <Badge variant="soft" tone="success">+12% vs last month</Badge>
            </div>
            <div className="flex items-center justify-between">
              <AvatarGroup max={3} size="sm">
                <Avatar name="Ana Silva" />
                <Avatar name="Bram de Vries" />
                <Avatar name="Chloé Martin" />
                <Avatar name="Daan Jansen" />
              </AvatarGroup>
              <span className="text-xs text-foreground-tertiary">4 awaiting a reply</span>
            </div>
          </CardContent>
          <CardFooter>
            <Button size="sm" variant="ghost">Dismiss</Button>
            <Button size="sm">Review</Button>
          </CardFooter>
        </Card>
      ),
      code: `<Card className="w-96 gap-4 py-5">
  <CardHeader>
    <CardTitle>Open proposals</CardTitle>
    <CardDescription>Sent in the last 30 days</CardDescription>
    <CardAction>
      <Button variant="ghost" size="icon-sm" aria-label="More">
        <MoreHorizontal />
      </Button>
    </CardAction>
  </CardHeader>
  <CardContent className="flex flex-col gap-3">
    <div className="flex items-baseline gap-2">
      <span className="text-2xl font-semibold tabular-nums">€ 62.000</span>
      <Badge variant="soft" tone="success">+12% vs last month</Badge>
    </div>
    <div className="flex items-center justify-between">
      <AvatarGroup max={3} size="sm">
        <Avatar name="Ana Silva" />
        <Avatar name="Bram de Vries" />
        <Avatar name="Chloé Martin" />
        <Avatar name="Daan Jansen" />
      </AvatarGroup>
      <span className="text-xs text-foreground-tertiary">4 awaiting a reply</span>
    </div>
  </CardContent>
  <CardFooter>
    <Button size="sm" variant="ghost">Dismiss</Button>
    <Button size="sm">Review</Button>
  </CardFooter>
</Card>`,
    },
    {
      name: "Interactive",
      description: "Hover strengthens the border; put the link or button inside.",
      render: () => (
        <Card variant="interactive" className="w-72 gap-1 py-4">
          <CardHeader>
            <CardTitle>Acme B.V.</CardTitle>
            <CardDescription>3 active projects</CardDescription>
          </CardHeader>
        </Card>
      ),
      code: `<Card variant="interactive">…</Card>`,
    },
  ],
);
