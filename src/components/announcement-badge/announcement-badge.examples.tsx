"use client";

import { defineExamples } from "../../lib/examples";
import type { BadgeStatusTone } from "../badge/badge";
import { AnnouncementBadge, type AnnouncementBadgeVariant } from "./announcement-badge";

const TONES: BadgeStatusTone[] = ["neutral", "primary", "success", "warning", "danger", "info"];
const VARIANTS: AnnouncementBadgeVariant[] = ["surface", "soft"];

export const { meta, examples } = defineExamples(
  {
    preview: () => <AnnouncementBadge lead="New" title="Circular gauges are live" icon="sparkles" href="/changelog" />,
    component: "AnnouncementBadge",
    category: "data-display",
    status: "beta",
    description: "Compound pill pairing a short lead badge with an announcement message and an optional sanitized link.",
    whenToUse: [
      "Release callouts, beta banners, or hero changelog links without hand-assembling Badge + Icon + Link.",
      "Keep `lead` to 1–2 short words and pass registered Lucide kebab icon names for JSON composition.",
    ],
    whenNotToUse: [
      "Single status tags or counts — use Badge or CountChip.",
      "Wrap-friendly inline alerts or retry banners — use Notice or Callout.",
    ],
    keyboard: [
      "Tab — move focus when `href` is set.",
      "Enter — follow the link when `href` is set.",
    ],
    tokens: ["background-raised", "background-hover", "border", "border-strong", "badge-primary", "primary-text", "ring", "radius-badge"],
    related: ["Badge", "Notice", "Icon", "Link"],
    controls: {
      variant: { type: "select", options: VARIANTS, default: "surface" },
      tone: { type: "select", options: TONES, default: "primary" },
      lead: { type: "text", default: "New" },
      title: { type: "text", default: "JSON composition v2 is available" },
    },
    playground: ({ variant, tone, lead, title }) => (
      <AnnouncementBadge variant={variant as AnnouncementBadgeVariant} tone={tone as BadgeStatusTone} lead={lead} title={title} href="/changelog" />
    ),
  },
  [
    {
      name: "Variants and links",
      description: "Surface and soft compound pills in static and linked modes.",
      render: () => (
        <div className="flex flex-col items-start gap-3">
          <AnnouncementBadge lead="New" title="Circular gauges are live" icon="sparkles" href="/changelog" />
          <AnnouncementBadge variant="soft" tone="success" lead="v0.25" title="Release notes published" href="/releases" />
          <AnnouncementBadge variant="surface" tone="info" lead="Beta" title="Model-free compose runtime" />
        </div>
      ),
      code: `<AnnouncementBadge lead="New" title="Circular gauges are live" icon="sparkles" href="/changelog" />\n<AnnouncementBadge variant="soft" tone="success" lead="v0.25" title="Release notes published" href="/releases" />`,
    },
    {
      name: "One icon inside the lead pill",
      description: "The leading icon joins the lead chip instead of floating beside it, in both variants.",
      render: () => (
        <div className="flex flex-col items-start gap-3">
          <AnnouncementBadge lead="New" title="Icon sits inside the pill" icon="sparkles" />
          <AnnouncementBadge variant="soft" tone="info" lead="Beta" title="Soft variant keeps one icon" icon="check" href="/changelog" />
        </div>
      ),
      code: `<AnnouncementBadge lead="New" title="Icon sits inside the pill" icon="sparkles" />`,
    },
    {
      name: "Semantic tones",
      description: "Lead chip adapts across neutral, primary, success, warning, danger, and info tones.",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <AnnouncementBadge tone="primary" lead="Feature" title="Workspace webhooks" />
          <AnnouncementBadge tone="warning" lead="Notice" title="Rate limit update" />
          <AnnouncementBadge tone="danger" lead="Incident" title="EU ingest degraded" />
        </div>
      ),
      code: `<AnnouncementBadge tone="warning" lead="Notice" title="Rate limit update" />`,
    },
  ],
);
