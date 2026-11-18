"use client";

import { AlertTriangle, Bell, Check, Clock, Info, Sparkles, XCircle, type LucideIcon } from "lucide-react";
import { Button } from "../button/button";
import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { Badge, BADGE_TONES, BADGE_VARIANTS, type BadgeTone } from "./badge";

const SIZES = ["sm", "md"] as const;

/** Leading icons for the playground. Badge has no icon prop: an icon is just a child. */
const ICONS = {
  none: null,
  check: Check,
  clock: Clock,
  info: Info,
  alert: AlertTriangle,
  error: XCircle,
  sparkles: Sparkles,
} as const satisfies Record<string, LucideIcon | null>;
const ICON_OPTIONS = Object.keys(ICONS) as (keyof typeof ICONS)[];

/** Default icon per tone for the "Tones with icon" example. */
const TONE_ICONS: Record<BadgeTone, LucideIcon> = {
  neutral: Clock,
  primary: Sparkles,
  success: Check,
  warning: AlertTriangle,
  danger: XCircle,
  info: Info,
};

export const { meta, examples } = defineExamples(
  {
    component: "Badge",
    keyboard: ["The badge has no focus stop or keyboard action; its status text is read in document order."],
    category: "data-display",
    status: "stable",
    description: "Pill-shaped label: a soft tint plus text for a category, count or state.",
    whenToUse: [
      "Categories, tags and counts next to a title or in a table cell.",
      "A compact state that is not a work-item status (e.g. Draft, Overdue, Beta).",
    ],
    whenNotToUse: [
      "Work-item status (todo, in progress, done) — use StatusLabel (icon + text).",
      "Actions — a Badge is not clickable; use a Button or a chip control.",
      "Long text — keep it to one or two words.",
    ],
    tokens: [
      "badge-neutral",
      "badge-primary",
      "primary-text",
      "badge-success",
      "badge-warning",
      "badge-danger",
      "badge-info",
      "radius-pill",
    ],
    related: ["StatusLabel", "Kbd"],
    preview: () => (
      <div className="flex items-center gap-2">
        <Badge size="sm">Draft</Badge>
        <Badge size="sm" tone="info">Sent</Badge>
        <Badge size="sm" tone="success">Paid</Badge>
        <Badge size="sm" tone="warning">Due</Badge>
      </div>
    ),
    controls: {
      tone: { type: "select", options: BADGE_TONES, default: "neutral" },
      variant: { type: "select", options: BADGE_VARIANTS, default: "soft" },
      size: { type: "select", options: SIZES, default: "md" },
      icon: {
        type: "select",
        options: ICON_OPTIONS,
        default: "none",
        description: "Leading Lucide icon, passed as a child",
      },
      label: { type: "text", default: "Label" },
    },
    playground: ({ tone, variant, size, icon, label }) => {
      const Icon = ICONS[icon as keyof typeof ICONS];
      return (
        <Badge
          tone={tone as BadgeTone}
          variant={variant as (typeof BADGE_VARIANTS)[number]}
          size={size as (typeof SIZES)[number]}
        >
          {Icon && <Icon aria-hidden />}
          {label}
        </Badge>
      );
    },
  },
  [
    {
      name: "Tones × variants",
      description: "Soft is the default; outline for quieter rows; dot keeps the label neutral.",
      render: () => (
        <ExampleMatrix label="Badge tones and variants" rows={BADGE_VARIANTS} columns={BADGE_TONES}
          renderCell={(variant, tone) => <Badge variant={variant} tone={tone}>{tone[0]!.toUpperCase() + tone.slice(1)}</Badge>} />
      ),
      code: `<Badge tone="success">Paid</Badge>
<Badge tone="warning" variant="outline">Due soon</Badge>
<Badge tone="danger" variant="dot">Overdue</Badge>`,
    },
    {
      name: "Sizes",
      description: "md (24px) by default; sm (20px) in dense tables.",
      render: () => (
        <ExampleMatrix label="Badge sizes" rows={SIZES} columns={["Label"] as const}
          renderCell={(size) => <Badge size={size} tone="primary">{size === "sm" ? "Small" : "Medium"}</Badge>} />
      ),
      code: `<Badge size="sm">Beta</Badge>
<Badge>Beta</Badge>`,
    },
    {
      name: "With icon",
      description:
        "Badge has no icon prop: put a Lucide icon before the label. It is sized to 12px automatically; mark it aria-hidden so the label carries the meaning.",
      render: () => (
        <div className="flex flex-col gap-2">
          <ExampleMatrix label="Badge tones with icons" rows={["soft", "outline"] as const} columns={BADGE_TONES}
            renderCell={(variant, tone) => {
              const Icon = TONE_ICONS[tone];
              return <Badge variant={variant} tone={tone}><Icon aria-hidden />{tone[0]!.toUpperCase() + tone.slice(1)}</Badge>;
            }} />
          <ExampleMatrix label="Badge icon sizes" rows={SIZES} columns={["Label"] as const}
            renderCell={(size) => <Badge size={size} tone="success"><Check aria-hidden />{size === "sm" ? "Small" : "Medium"}</Badge>} />
        </div>
      ),
      code: `<Badge tone="success"><Check aria-hidden />Approved</Badge>
<Badge tone="warning" variant="outline"><AlertTriangle aria-hidden />Due soon</Badge>
<Badge size="sm" tone="info"><Info aria-hidden />Sent</Badge>`,
    },
    {
      name: "Notification counts",
      description: "Soft fills are opaque, so the bell cannot show through an overlapping count. The button announces the unread count; the badge is decorative.",
      render: () => (
        <div className="flex items-center gap-6 p-2">
          {(["primary", "danger"] as const).map((tone) => (
            <Button key={tone} variant="ghost" size="icon-sm" className="relative" aria-label={tone === "danger" ? "Notifications (99+ unread, critical)" : "Notifications (62 unread)"}>
              <Bell aria-hidden />
              <Badge size="sm" tone={tone} className={
                // position-exception: notification badge overlaps its icon button
                "absolute -top-1 -end-1"
              } aria-hidden="true">{tone === "danger" ? "99+" : "62"}</Badge>
            </Button>
          ))}
        </div>
      ),
      code:
      // position-exception: notification badge overlaps its icon button
      `<Button variant="ghost" size="icon-sm" className="relative" aria-label="Notifications (62 unread)">
  <Bell aria-hidden />
  <Badge size="sm" tone="primary" className="absolute -top-1 -end-1" aria-hidden="true">62</Badge>
</Button>`,
    },
    {
      name: "In a row",
      description: "A proposal row: title, client and a state badge.",
      render: () => (
        <div className="grid h-row grid-cols-[auto_1fr_auto] items-center gap-3 text-body">
          <span className="font-medium text-foreground">Website redesign</span>
          <span className="text-foreground-tertiary">Acme B.V.</span>
          <Badge size="sm" tone="info">
            Sent
          </Badge>
        </div>
      ),
      code: `<Badge size="sm" tone="info">Sent</Badge>`,
    },
  ],
);
