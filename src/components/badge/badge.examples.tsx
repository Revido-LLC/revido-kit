import { AlertTriangle, Check, Clock, Info, Sparkles, XCircle, type LucideIcon } from "lucide-react";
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
      "primary-subtle",
      "primary-text",
      "success-subtle",
      "warning-subtle",
      "destructive-subtle",
      "info-subtle",
      "background-active",
      "radius-pill",
    ],
    related: ["StatusLabel", "Kbd"],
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
        <div className="flex flex-col gap-2">
          {BADGE_VARIANTS.map((variant) => (
            <div key={variant} className="flex flex-wrap items-center gap-2">
              {BADGE_TONES.map((tone) => (
                <Badge key={tone} variant={variant} tone={tone}>
                  {tone[0]!.toUpperCase() + tone.slice(1)}
                </Badge>
              ))}
            </div>
          ))}
        </div>
      ),
      code: `<Badge tone="success">Paid</Badge>
<Badge tone="warning" variant="outline">Due soon</Badge>
<Badge tone="danger" variant="dot">Overdue</Badge>`,
    },
    {
      name: "Sizes",
      description: "md (24px) by default; sm (20px) in dense tables.",
      render: () => (
        <div className="flex items-center gap-2">
          <Badge size="sm" tone="primary">Small</Badge>
          <Badge tone="primary">Medium</Badge>
        </div>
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
          {(["soft", "outline"] as const).map((variant) => (
            <div key={variant} className="flex flex-wrap items-center gap-2">
              {BADGE_TONES.map((tone) => {
                const Icon = TONE_ICONS[tone];
                return (
                  <Badge key={tone} variant={variant} tone={tone}>
                    <Icon aria-hidden />
                    {tone[0]!.toUpperCase() + tone.slice(1)}
                  </Badge>
                );
              })}
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2">
            <Badge size="sm" tone="success">
              <Check aria-hidden />
              Small
            </Badge>
            <Badge tone="success">
              <Check aria-hidden />
              Medium
            </Badge>
          </div>
        </div>
      ),
      code: `<Badge tone="success"><Check aria-hidden />Approved</Badge>
<Badge tone="warning" variant="outline"><AlertTriangle aria-hidden />Due soon</Badge>
<Badge size="sm" tone="info"><Info aria-hidden />Sent</Badge>`,
    },
    {
      name: "In a row",
      description: "A proposal row: title, client and a state badge.",
      render: () => (
        <div className="flex h-row items-center gap-3 text-body">
          <span className="font-medium text-foreground">Website redesign</span>
          <span className="text-foreground-tertiary">Acme B.V.</span>
          <Badge size="sm" tone="info" className="ml-auto">
            Sent
          </Badge>
        </div>
      ),
      code: `<Badge size="sm" tone="info">Sent</Badge>`,
    },
  ],
);
