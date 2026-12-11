---
name: revido-kit
description: Use when building, editing, or composing React UI screens, forms, dashboards, or JSON specs with @revido/kit, or when fixing revido-kit/no-kit-restyle lint errors.
---

# Revido Kit

## Overview

`@revido/kit` is a model-free React Aria + Tailwind CSS v4 component system. Read `@revido/kit/llms.txt` for usage guidance and `@revido/kit/manifest.json` for exact JSON-serializable prop and action schemas.

## Component Selection Recipe

Use the Kit primitive and semantic props directly instead of custom wrappers, SVG rings, or utility class overrides:

| UI Need | Use This Component & Props | Never Use Instead |
|---|---|---|
| Circular or half-circle quota dial | `<ProgressRing value={72} shape="circle" \| "arc" valueText="..." caption="..." />` | Hand-rolled `<svg>`, `valueFormatter` callbacks |
| Linear multi-segment or target bar | `<Meter />`; table cell chip: `<ProgressPill />` | Custom CSS progress `<div>` |
| Joined input prefix/suffix or copy button | `<TextField prefix="https://" suffix=".revido.co" copyable />` | Flex wrapper `<div>` + `<Input>` + manual copy handler |
| Release / feature pill with safe link | `<AnnouncementBadge lead="New" title="..." icon="sparkles" href="/changelog" />` | Raw `<a>` + nested `<Badge>` |
| Onboarding / carousel dot or line indicator | `<StepDots count={4} variant="dots" \| "lines" framed />` (`<AgentStepDots>` for `stepDots.goTo`) | Custom button dot rows |
| Layered halo icon marker | `<IconTile name="sparkles" variant="ring" tone="primary" size="lg" />` | `className="ring-4"` on `IconTile` |
| Destructive button | `<Button variant="danger">` | `variant="destructive"` or palette text colors |
| Spacing between siblings | Parent `flex` / `grid` with `gap-*`; let `Card` / `Page` own padding | `mt-*`, `mb-*`, `mx-*`, `space-y-*`, or `p-0` resets on `CardHeader` / `CardContent` |

## Complete Example

```tsx
import { AnnouncementBadge, Card, CardContent, CardHeader, CardTitle, IconTile, ProgressRing, StepDots, TextField } from "@revido/kit";

export function WorkspaceQuotaCard({ webhookHost }: { webhookHost: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <IconTile name="sparkles" variant="ring" tone="primary" />
        <CardTitle>Workspace Quota &amp; Webhooks</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <AnnouncementBadge lead="New" title="Circular quota dials live" href="/changelog" />
        <ProgressRing value={18} max={25} shape="arc" size="lg" tone="success" valueText="18 / 25" caption="Seats used" label="Seat quota" />
        <TextField label="Webhook URL" prefix="https://" value={webhookHost} isReadOnly copyable />
        <StepDots count={4} defaultStep={1} label="Onboarding steps" />
      </CardContent>
    </Card>
  );
}
```

For `@revido/kit/compose` `PageSpec` JSON specs, use flat element maps with registered `IconName` strings (such as `"sparkles"`) and string `valueText`/`caption` props:

```json
{
  "kitVersion": "0.24.1",
  "schemaVersion": 1,
  "root": "root",
  "elements": {
    "root": { "type": "Card", "props": {}, "children": ["ring", "pill", "dots"] },
    "ring": { "type": "ProgressRing", "props": { "value": 18, "max": 25, "valueText": "18 / 25 seats", "label": "Seat quota" } },
    "pill": { "type": "AnnouncementBadge", "props": { "lead": "New", "title": "CLI v0.25", "href": "/changelog" } },
    "dots": { "type": "StepDots", "props": { "count": 4, "defaultStep": 1, "label": "Onboarding steps" } }
  }
}
```

## Common Rationalizations

| Rationalization | Reality | Fix |
|---|---|---|
| "`mt-4` is placement, so outer margins on a Kit component are fine." | Kit enforces zero outer margins on components and examples; parent layouts own spacing. | Move spacing to parent `flex`/`grid` `gap-*` and omit `mt-*`. |
| "Add `p-0` to `CardHeader` / `CardContent` inside `<Card padding=\"md\">`." | Mixing `Card` padding props with `p-0` resets conflicts with owned slot spacing. | Omit `p-0` and omit extra padding overrides on `CardHeader` / `CardContent`. |
| "Keep `variant=\"destructive\"` or `text-blue-600` to ship fast." | Kit never uses `"destructive"` or Tailwind palette colors; both fail lint and contrast tokens. | Use `variant="danger"` or semantic props (`tone`, `variant`). |
| "Compose isn't flexible enough without a `valueFormatter` callback." | Functions cannot serialize in `PageSpec` JSON and are stripped as unsupported. | Pass formatted string props (`valueText`, `caption`) and kebab `IconName` strings. |

## Verification Gate

1. Run `kitEslint` with `--max-warnings 0` (treats `revido-kit/no-kit-restyle` warnings as errors).
2. Run TypeScript check (`tsc --noEmit`).
3. Verify light and dark themes render with no console errors.
