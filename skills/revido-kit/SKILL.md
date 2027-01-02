---
name: revido-kit
description: Use when building, editing, or composing React UI screens, forms, dashboards, or JSON specs with @revido/kit, or when fixing findings of `revido check`, revido-kit/no-kit-restyle, revido-kit/no-margin, revido-kit/no-own-part or revido-kit/no-misuse.
---

# Revido Kit

## Overview

`@revido/kit` is a model-free React Aria + Tailwind CSS v4 component system. Read `@revido/kit/llms.txt` for usage guidance and `@revido/kit/manifest.json` for exact JSON-serializable prop and action schemas.

- **Scope:** `@revido/kit` is strictly for app/SaaS UIs — do not add marketing-website primitives (heroes, pricing tables, testimonials, marketing banners).

- **Email:** transactional emails use `renderEmail` from `@revido/kit/email`, see [references/email.md](references/email.md). To show an email someone received or sent, use `EmailMessage`.

## Look It Up Before You Write

The installed package documents itself, for its exact version. Never guess a component name or prop:

1. `npx @revido/kit find date range` searches components by need. The full list, with when to use and when not to use each, is [references/components.md](references/components.md).
2. `npx @revido/kit docs DateRangePicker` prints props, keyboard behaviour and working examples. The same text is in `node_modules/@revido/kit/dist/generated/docs/<slug>.md`.
3. Copy the closest example, then change it. `npx @revido/kit add-recipe <slug>` writes it into the project.

A project without the Kit's styles, lint rules or provider: run `npx @revido/kit init --yes` first.

## Resolution Hierarchy

When a screen needs colour, space, size or direction, resolve in this order and stop at the first step that fits:

1. **Kit component semantic props** - `variant`, `tone`, `size`, `shape`, `prefix`/`suffix`/`copyable`. A prop beats any class.
2. **Kit layout and semantic token utilities** - `flex`/`grid` with `gap-*` for spacing, `bg-background-*`, `text-foreground-*`, `border-*`, `rounded-*`.
3. **Theme tokens** - `createTheme` for a client accent, typeface or look (corners, shadows, lines, page shade: see [references/theming.md](references/theming.md)), `KitThemeScope` for a scoped snapshot, and the theme CSS (`@revido/kit/css`, `.dark` for dark mode).
4. **Documented exception comment** - only when none of the above can express it, and only with an adjacent `// direction-exception: <reason>` or `// position-exception: <reason>`.

## Component Selection Recipe

Use the Kit primitive and semantic props directly instead of custom wrappers, SVG rings, or utility class overrides:

| UI Need | Use This Component & Props | Never Use Instead |
|---|---|---|
| Circular or half-circle quota dial | `<ProgressRing value={72} shape="circle" \| "arc" valueText="..." caption="..." />` | Hand-rolled `<svg>`, `valueFormatter` callbacks |
| Linear multi-segment or target bar | `<Meter />`; table cell chip: `<ProgressPill />` | Custom CSS progress `<div>` |
| Joined input prefix/suffix or copy button | `<TextField prefix="https://" suffix=".revido.co" copyable />` | Flex wrapper `<div>` + `<Input>` + manual copy handler |
| Places on a map | `<MapView>` with `<MapMarker>` and `<MapRoute>` inside `<MapProvider>`; areas such as delivery zones: `<MapArea>`, drawn by people: `<MapAreaEditor>`; list next to it: `<MapSplit>`; choose one exact point: `<MapPinPicker>` (all from `@revido/kit/map`) | A Google Maps package, an embedded `<iframe>`, an API key in the source |
| PDF, image or file preview | `<FilePreview>` or `<FilePreviewDialog>` with the bytes in `blob`; for PDFs, install pdf.js and call `setPdfLoader` once, see [references/pdf.md](references/pdf.md) | A hand-written `<iframe>`, a PDF viewer package, `workerSrc` |
| Release / feature pill with safe link | `<AnnouncementBadge lead="New" title="..." icon="sparkles" href="/changelog" />` | Raw `<a>` + nested `<Badge>` |
| Onboarding / carousel dot or line indicator | `<StepDots count={4} variant="dots" \| "lines" framed />` (`<AgentStepDots>` for `stepDots.goTo`) | Custom button dot rows |
| Layered halo icon marker | `<IconTile name="sparkles" variant="ring" tone="primary" size="lg" />` | `className="ring-4"` on `IconTile` |
| Destructive button | `<Button variant="danger">` | `variant="destructive"` or palette text colors |
| Heading above a part of a page | `<SectionHeading title="Team" count={4} description="…" actions={…} />`; the page's own title: `PageHeader`; in a card: `CardTitle` | `<h2 className="text-lg font-semibold">` |
| A date or time | `<DateText value={task.dueAt} />`, with `format="date" \| "dateTime" \| "time" \| "relative"`; as a string: `formatDate()` | `toLocaleDateString()`, `Intl.DateTimeFormat`, `format()` of date-fns |
| A status | One `defineStatuses({ paid: { label: "Paid", tone: "success" }, … })` beside the type, then `<Status of={invoiceStatuses} value={invoice.status} />`; choices: `invoiceStatuses.options()` | A `Badge` with `tone={status === … ? … : …}` or a map of colors |
| Ask before something that cannot be undone | `const confirm = useConfirm()`, then `if (await confirm({ title: "Delete the task?", danger: true })) …`; a button that always asks: `AlertDialog` | `window.confirm()`, own open state for a dialog |
| A person with their name | `<PersonName name={task.owner?.name} src={…} />` (shows "Unassigned" without one) | `<Avatar />` and a `<span>` |
| An icon with a size | `<Icon as={Check} size="sm" />`: xs 12, sm 14, md 16, lg 20, xl 24px; inside a Button or MenuItem leave the size out | `<Check className="size-4" />`, `<Check size={16} />` |
| A list that can be empty | `DataTable` / `DataGrid` with `emptyState={<EmptyState density="compact" icon="inbox" title="No invoices yet" description="…" />}`, `ListView` with `renderEmptyState` | The bare "No rows" |
| A field or icon button without visible words | `aria-label="Search orders"`; a placeholder or a tooltip is no name | `<TextField placeholder="Search" />` |
| An error under a field | `errorMessage={errors.name}` with `isInvalid={Boolean(errors.name)}` | `errorMessage` alone: it never shows. Clear the error when the value changes, or the form cannot be sent |
| A link that opens a new tab or downloads | `<Button href="…" reloadDocument target="_blank">` | `target` without `reloadDocument`: it does nothing |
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
  "kitVersion": "0.46.0",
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
| "`mt-4` is placement, so outer margins on a Kit component are fine." | Parent layouts own spacing; `revido-kit/no-margin` reports margins and `space-x/y-*` on every element. | Move spacing to parent `flex`/`grid` `gap-*`, then padding. Only when neither can do it: a `spacing-exception: <reason>` comment. |
| "Add `p-0` to `CardHeader` / `CardContent` inside `<Card padding=\"md\">`." | Mixing `Card` padding props with `p-0` resets conflicts with owned slot spacing. | Omit `p-0` and omit extra padding overrides on `CardHeader` / `CardContent`. |
| "Keep `variant=\"destructive\"` or `text-blue-600` to ship fast." | Kit never uses `"destructive"` or Tailwind palette colors; both fail lint and contrast tokens. | Use `variant="danger"` or semantic props (`tone`, `variant`). |
| "This dialog is short, so I centre its title." | Titles of dialogs, sheets and alert dialogs start at the same edge everywhere; `revido-kit/no-kit-restyle` reports alignment classes on them. | Remove `text-center` / `justify-center`. An icon before the text in `DialogTitle` gets its own gap. |
| "I draw a tinted box for this message." | A message is a `Callout` (in a region) or a `Notice` (one line). Both are Cards with the tone in an `IconTile`. | Use `<Callout tone="warning" title="…">`; never a hand-made coloured box. |
| "I hide table columns on a phone, or let the table scroll." | `DataTable` turns its rows into a readable list on a phone by itself. | Say where a value goes with `narrowColumns={{ status: "end", points: "hidden" }}`. |
| "The first column of my table is a time, so that is what its rows are called." | Screen readers name a row by its `title` column. | Point to the column that says what the row is: `narrowColumns={{ client: "title" }}`. |
| "Compose isn't flexible enough without a `valueFormatter` callback." | Functions cannot serialize in `PageSpec` JSON and are stripped as unsupported. | Pass formatted string props (`valueText`, `caption`) and kebab `IconName` strings. |

## This is NOT shadcn/Radix

- **No `asChild` assumptions.** Only components that document it support it (`Button` does, via Kit `Slot`). Check `@revido/kit/manifest.json` before passing `asChild` to a trigger; most Kit components have no such prop.
- **No `variant="destructive"`.** Kit's destructive button is `variant="danger"` (soft-tint destructive). Tones are `tone`, not shadcn variant names.
- **No raw `sonner` imports.** Mount Kit's `Toaster` once and call the `toast` re-exported from `@revido/kit`; never import `sonner` or add a second toaster.
- **No `react-hook-form` assumptions.** Kit fields are React Aria: `onChange` delivers the typed value (string, boolean, `DateValue`, id), selects and tabs fire `onSelectionChange`, and state is controlled through `value`/`onChange` - not `register()` refs or `fieldState`.
- **No Google Fonts Inter.** Google Fonts and Fontsource drop Inter's `cv11`/`ss01`. Use `revidoFont` from `@revido/kit/next/font` in Next.js, or `@revido/kit/css/fonts.css` elsewhere.
- **State props.** Most components use React Aria names (`isDisabled`, `isOpen`, `isPending`). `Button`, `Checkbox`, `RadioGroup`, `Switch` and `Slider` take `disabled`; `Button` and `DataTable` take `loading`. Check the component page.
- **Correct subpaths.** `@revido/kit` (UI), `@revido/kit/agent`, `@revido/kit/compose`, `@revido/kit/editor`, `@revido/kit/map` (Google Maps), `@revido/kit/next` (client adapter), `@revido/kit/next/font` (server font), `@revido/kit/tokens`, `@revido/kit/manifest`, `@revido/kit/eslint`.

## Verification Gate

After an update of the Kit, first run `npx @revido/kit upgrade` on a clean git tree and read what it changed: it makes the repairs that have one answer.

1. Run `npx @revido/kit check`. It lists what does not follow the Kit, with file, line and fix, and fails on anything new. Fix every new finding; also run it on the files you changed with `--all`. Never raise `kit-baseline.json` by hand, and never add an `eslint-disable` comment to get past it: only when no prop or part of the Kit fits, with the reason after `--` in the comment (without it the comment is a finding too). After fixing old findings, run it with `--save`.
2. Run TypeScript check (`tsc --noEmit`). The types refuse a field without a name, state without its handler and a prop that does nothing; the error says what to add. Never get past it with `as any` or `@ts-expect-error`.
3. Run the project's tests, then complete the main interaction in a browser at desktop and phone widths.
4. Verify light and dark themes render with no console errors.

## References

- [Choose a component](references/components.md) - every component, when to use it and when not to.
- [Compose (`@revido/kit/compose`)](references/compose.md) - `PageSpec` JSON, validation, rendering and adapters.
- [Agent actions (`@revido/kit/agent`)](references/agent-actions.md) - `defineAgentActions`, `useAgentTarget`, command validation and readiness.
- [PDF previews](references/pdf.md) - the loader code for the full viewer, and what happens without it.
- [Theming](references/theming.md) - `createTheme`, `KitThemeScope`, token CSS, fonts and dark mode.
