"use client";

import { AlertTriangle, Bell, Check, Clock, Info, Package, Sparkles, XCircle, type LucideIcon } from "lucide-react";
import { Button } from "../button/button";
import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { Badge, BADGE_CATEGORY_TONES, BADGE_STATUS_TONES, BADGE_TONES, BADGE_VARIANTS, type BadgeCategoryTone, type BadgeStatusTone, type BadgeTone } from "./badge";

const SIZES = ["sm", "md"] as const;

/** Leading icons for the playground. */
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

/** Icon per state for the "With icon" example. */
const TONE_ICONS: Record<BadgeStatusTone, LucideIcon> = {
  neutral: Clock,
  primary: Sparkles,
  success: Check,
  warning: AlertTriangle,
  danger: XCircle,
  info: Info,
};

/** Example kinds for the category tones. */
const CATEGORY_LABELS: Record<BadgeCategoryTone, string> = {
  "category-1": "Design",
  "category-2": "Research",
  "category-3": "Legal",
  "category-4": "Sales",
  "category-5": "Travel",
  "category-6": "Garden",
  "category-7": "Support",
  "category-8": "Archive",
};

export const { meta, examples } = defineExamples(
  {
    component: "Badge",
    keyboard: ["The badge has no focus stop or keyboard action; its status text is read in document order."],
    category: "data-display",
    status: "stable",
    description: "Small read-only label: a colored dot for what kind, a soft tint for what state.",
    whenToUse: [
      "What kind something is, with a category tone (dot).",
      "What state it is in, with a status tone (tint).",
    ],
    whenNotToUse: [
      "Work-item status: use StatusLabel.",
      "Something to press or remove: use Chip.",
      "Counts: use CountChip.",
      "A status tone to tell kinds apart: it reads as a state.",
    ],
    tokens: ["badge-neutral", "category-1", "category-1-dot", "badge-category-1", "radius-badge"],
    related: ["Chip", "CountChip", "StatusLabel"],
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
      variant: { type: "select", options: ["default", ...BADGE_VARIANTS], default: "default" },
      size: { type: "select", options: SIZES, default: "md" },
      icon: {
        type: "select",
        options: ICON_OPTIONS,
        default: "none",
      },
      label: { type: "text", default: "Label" },
    },
    playground: ({ tone, variant, size, icon, label }) => {
      const Icon = ICONS[icon as keyof typeof ICONS];
      return (
        <Badge
          tone={tone as BadgeTone}
          variant={variant === "default" ? undefined : variant as (typeof BADGE_VARIANTS)[number]}
          size={size as (typeof SIZES)[number]}
          icon={Icon && <Icon />}
        >
          {label}
        </Badge>
      );
    },
  },
  [
    {
      name: "Tones × variants",
      description: "Soft is the default for a state.",
      render: () => (
        <ExampleMatrix label="Badge tones and variants" rows={BADGE_VARIANTS} columns={BADGE_STATUS_TONES}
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
      description: "`icon` is decorative: the text carries the meaning.",
      render: () => (
        <div className="flex flex-col gap-2">
          <ExampleMatrix label="Badge tones with icons" rows={["soft", "outline"] as const} columns={BADGE_STATUS_TONES}
            renderCell={(variant, tone) => {
              const Icon = TONE_ICONS[tone];
              return <Badge variant={variant} tone={tone} icon={<Icon />}>{tone[0]!.toUpperCase() + tone.slice(1)}</Badge>;
            }} />
          <ExampleMatrix label="Badge icon sizes" rows={SIZES} columns={["Label"] as const}
            renderCell={(size) => <Badge size={size} tone="success" icon={<Check />}>{size === "sm" ? "Small" : "Medium"}</Badge>} />
        </div>
      ),
      code: `<Badge tone="success" icon={<Check />}>Approved</Badge>`,
    },
    {
      name: "Category tones",
      description: "Eight tones that say what kind something is. Pick one per kind and keep it; set your own in the theme with `colors.categories`.",
      render: () => (
        <ExampleMatrix label="Badge category tones" rows={["dot", "plain", "icon", "soft", "outline"] as const} columns={BADGE_CATEGORY_TONES}
          renderCell={(look, tone) => <Badge variant={look === "icon" ? "dot" : look} icon={look === "icon" ? <Package /> : undefined} tone={tone}>{CATEGORY_LABELS[tone]}</Badge>} />
      ),
      code: `<Badge tone="category-1">Design</Badge>
<Badge tone="category-2" variant="plain" size="sm">Research</Badge>
<Badge tone="category-3" icon={<Scale />}>Legal</Badge>`,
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
          <span className="text-foreground-tertiary">Willow B.V.</span>
          <Badge size="sm" tone="info">
            Sent
          </Badge>
        </div>
      ),
      code: `<Badge size="sm" tone="info">Sent</Badge>`,
    },
  ],
);
