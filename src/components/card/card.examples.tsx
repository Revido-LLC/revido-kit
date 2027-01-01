"use client";

import { Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Avatar, AvatarGroup } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { TextField } from "../input/text-field";
import { Menu, MenuItem, MenuSeparator, MenuTrigger } from "../menu/menu";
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
    keyboard: ["Card is a non-focusable surface. When interactive, place a real link or button inside; Tab reaches it and Enter or Space activates it."],
    tokens: ["card", "card-foreground", "border", "border-strong", "shadow-card", "radius-card"],
    subcomponents: ["CardHeader", "CardTitle", "CardDescription", "CardAction", "CardContent", "CardFooter"],
    related: ["Separator", "Skeleton"],
    preview: () => (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Pipeline</CardTitle>
          <CardDescription>Open deals</CardDescription>
        </CardHeader>
        <CardContent><div className="text-2xl font-semibold tabular-nums">€48,000</div></CardContent>
      </Card>
    ),
    controls: {
      variant: { type: "select", options: VARIANTS, default: "default" },
      title: { type: "text", default: "Revenue this month" },
    },
    playground: ({ variant, title }) => (
      <Card variant={variant as (typeof VARIANTS)[number]} className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>Invoiced, excl. VAT</CardDescription>
        </CardHeader>
        <CardContent><div className="text-2xl font-semibold tabular-nums">€ 48.250</div></CardContent>
      </Card>
    ),
  },
  [
    {
      name: "Anatomy",
      description: "Header (title, description, action), content and footer. The parts own the padding: 24px outer edge, 16px between header and body — don't add `py-*` to the Card. Space content siblings with flex/grid gaps, then container padding; cards have no outer margins.",
      render: () => (
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Open proposals</CardTitle>
            <CardDescription>Sent in the last 30 days</CardDescription>
            <CardAction>
              <MenuTrigger>
                <Button variant="ghost" size="icon-sm" aria-label="More">
                  <MoreHorizontal />
                </Button>
                <Menu placement="bottom end" aria-label="Proposal actions">
                  <MenuItem id="edit" leading={{ kind: "icon", icon: <Pencil /> }}>
                    Edit
                  </MenuItem>
                  <MenuItem id="duplicate" leading={{ kind: "icon", icon: <Copy /> }}>
                    Duplicate
                  </MenuItem>
                  <MenuSeparator />
                  <MenuItem id="delete" leading={{ kind: "icon", icon: <Trash2 /> }} tone="danger">
                    Delete
                  </MenuItem>
                </Menu>
              </MenuTrigger>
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
      code: `<Card className="w-full max-w-sm">
  <CardHeader>
    <CardTitle>Open proposals</CardTitle>
    <CardDescription>Sent in the last 30 days</CardDescription>
    <CardAction>
      <MenuTrigger>
        <Button variant="ghost" size="icon-sm" aria-label="More">
          <MoreHorizontal />
        </Button>
        <Menu placement="bottom end" aria-label="Proposal actions">
          <MenuItem id="edit" leading={{ kind: "icon", icon: <Pencil /> }}>Edit</MenuItem>
          <MenuItem id="duplicate" leading={{ kind: "icon", icon: <Copy /> }}>Duplicate</MenuItem>
          <MenuSeparator />
          <MenuItem id="delete" leading={{ kind: "icon", icon: <Trash2 /> }} tone="danger">Delete</MenuItem>
        </Menu>
      </MenuTrigger>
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
        <Card variant="interactive" className="w-(--size-step-72) max-w-full">
          <CardHeader className="pb-6">
            <CardTitle>Willow B.V.</CardTitle>
            <CardDescription>3 active projects</CardDescription>
          </CardHeader>
        </Card>
      ),
      code: `<Card variant="interactive">
  <CardHeader className="pb-6">…</CardHeader>
</Card>`,
    },
    {
      name: "Padding",
      description: "`padding` (`sm` 12px, `md` 16px, `lg` 24px) pads a Card whose children are raw content, instead of a `p-*` class. Default `none` keeps tables and lists flush; don't combine with the Card parts, which own their padding.",
      render: () => (
        <Card padding="md" className="w-full max-w-sm">
          <span className="text-body text-foreground-secondary">Raw content padded by the Card.</span>
        </Card>
      ),
      code: `<Card padding="md">
  <span className="text-body text-foreground-secondary">Raw content padded by the Card.</span>
</Card>`,
    },
    {
      name: "Settings section",
      description:
        "Header, form body and a footer action row. Footer actions sit 24px below the body and 24px above the card edge; with `border-t` the footer gets 24px above the actions too.",
      render: () => (
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Defaults</CardTitle>
            <CardDescription>Applied to new projects.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <TextField label="Default hourly rate (€)" defaultValue="95" />
            <TextField label="Proposal validity (days)" defaultValue="30" />
          </CardContent>
          <CardFooter>
            <Button variant="ghost">Cancel</Button>
            <Button>Save changes</Button>
          </CardFooter>
        </Card>
      ),
      code: `<Card>
  <CardHeader>
    <CardTitle>Defaults</CardTitle>
    <CardDescription>Applied to new projects.</CardDescription>
  </CardHeader>
  <CardContent className="flex flex-col gap-4">
    <TextField label="Default hourly rate (€)" defaultValue="95" />
    <TextField label="Proposal validity (days)" defaultValue="30" />
  </CardContent>
  <CardFooter>
    <Button variant="ghost">Cancel</Button>
    <Button>Save changes</Button>
  </CardFooter>
</Card>`,
    },
    {
      name: "Content only",
      description:
        "CardContent has no top padding by design (header owns the top edge). Without CardHeader, add `pt-(--card-inset)` on the first CardContent — or prefer CardHeader + CardTitle for titled sections.",
      render: () => (
        <Card className="w-full max-w-sm">
          <CardContent className="pt-(--card-inset)">
            <p className="text-body text-foreground-secondary">
              Untitled body: first CardContent needs <code className="text-xs">pt-(--card-inset)</code>.
            </p>
          </CardContent>
        </Card>
      ),
      code: `<Card>
  <CardContent className="pt-(--card-inset)">…</CardContent>
</Card>`,
    },

    {
      name: "Project summary",
      description: "Put one action in the header when the whole card stands for a single record.",
      render: () => (
        <Card>
          <CardHeader>
            <CardTitle>Client portal</CardTitle>
            <CardAction>
              <Button variant="ghost" size="sm">Edit</Button>
            </CardAction>
          </CardHeader>
          <CardContent>The design is approved and the build starts on Monday.</CardContent>
        </Card>
      ),
      code: `<Card>
  <CardHeader>
    <CardTitle>Client portal</CardTitle>
    <CardAction>
      <Button variant="ghost" size="sm">Edit</Button>
    </CardAction>
  </CardHeader>
  <CardContent>The design is approved and the build starts on Monday.</CardContent>
</Card>`,
    },
    {
      name: "Stored brand preview",
      description: "Only the preview banner uses the stored business fill and contrasting text. Ordinary panels retain semantic surfaces.",
      render: () => <Card accent={{ color: "var(--primary)", width: 3 }} className="w-full max-w-sm overflow-hidden"><CardHeader colors={{ background: "var(--primary)", foreground: "var(--primary-foreground)" }}><CardTitle>Client portal proposal</CardTitle><CardDescription>Business brand preview</CardDescription></CardHeader><CardContent className="pt-4">Proposal details retain the app theme.</CardContent></Card>,
      code: '<Card accent={{ color: moduleColor, width: 3 }}>\n  <CardHeader colors={{ background: brandFill, foreground: contrastingText }}>\n    <CardTitle>Proposal</CardTitle>\n  </CardHeader>\n  <CardContent>Proposal details</CardContent>\n</Card>',
    },
  ],
);
