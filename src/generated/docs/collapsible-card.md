# CollapsibleCard

> Card with a trailing header chevron that expands or collapses its body, optionally persisting state per viewer.

- Status: **beta**
- Category: Layout
- Import: `import { CollapsibleCard } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/collapsible-card

A Card whose body can be expanded or collapsed from a trailing header chevron.
When collapsed, the body unmounts so hidden controls are removed from the tab order.

## When to use

- Dashboard or detail sections that start open but can be tucked away to reduce vertical scroll.
- Secondary settings or checklists where a header summary badge communicates status while collapsed.

## When not to use

- Inline text disclosure without a card surface — use Disclosure.
- Contextual alerts or requirement banners — use Callout with collapsible.

## Keyboard

- Tab — focus the header toggle button (and body controls when expanded)
- Enter / Space — expand or collapse the card body

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Body content rendered inside `CardContent` when expanded; unmounted when collapsed. |
| `title` (required) | `ReactNode` |  | Visible heading rendered in the card header. |
| `collapseLabel` | `string` | `"Hide details"` | Accessible name of the toggle button while expanded. |
| `defaultExpanded` | `boolean` | `true` | Initial uncontrolled expanded state. |
| `description` | `ReactNode` |  | Optional supporting line rendered below the title. |
| `divided` | `boolean` | `true` | Renders a hairline divider between header and content when expanded. |
| `expandLabel` | `string` | `"Show details"` | Accessible name of the toggle button while collapsed. |
| `isExpanded` | `boolean` |  | Controlled expanded state; provide when the application owns disclosure state. |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | Called when the user toggles the card's expanded state. |
| `persistenceKey` | `string` |  | Optional key for persisting expanded state in `localStorage` under `kit:card:<key>`. |
| `summary` | `ReactNode` |  | Concise status or progress content placed in `CardAction` beside the trailing chevron. |
| `titleSize` | `"default" \| "large"` | `"default"` | Heading size forwarded to `CardTitle`. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### With summary badge

Places a concise status chip beside the trailing chevron so key context stays visible when collapsed.

Usage fragment · Supply the application values shown below.

```tsx
<CollapsibleCard
  title="QA readiness"
  description="Release 2.4"
  summary={<Badge size="sm" variant="soft" tone="info">3 of 4</Badge>}
>
  <p>One acceptance check remains before handoff.</p>
</CollapsibleCard>
```

### Collapsed by default

Starts collapsed with defaultExpanded={false} for secondary details.

Usage fragment · Supply the application values shown below.

```tsx
<CollapsibleCard title="Audit history" description="12 events recorded" defaultExpanded={false}>
  <p>Approved by Ana Silva on Oct 14.</p>
</CollapsibleCard>
```

### Controlled

Owns expansion externally via isExpanded and onExpandedChange.

Usage fragment · Supply the application values shown below.

```tsx
<CollapsibleCard
  title="Controlled section"
  isExpanded={expanded}
  onExpandedChange={setExpanded}
>
  <p>Parent controls and the header chevron stay in sync.</p>
</CollapsibleCard>
```

### Literal anatomy

Static component anatomy; bind onExpandedChange in the consuming app.

Usage fragment · Supply the application values shown below.

```tsx
<CollapsibleCard title="Summary" description="Static preview">
  <p>Ready for review.</p>
</CollapsibleCard>
```

## Tokens

- `--card` — Role: raised surface tier; alias of background-raised. shadcn alias of background-raised for Card. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--card-foreground` — Role: primary text on the raised card tier. Text on cards. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--radius-card` — Cards and panels. (0.5rem)

## Related

- [Card](https://kit.revido.co/components/card.md)
- [Disclosure](https://kit.revido.co/components/disclosure.md)
- [Callout](https://kit.revido.co/components/callout.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `description`, `summary`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "x-kit": "node",
      "description": "Visible heading rendered in the card header."
    },
    "description": {
      "x-kit": "node",
      "description": "Optional supporting line rendered below the title."
    },
    "summary": {
      "x-kit": "node",
      "description": "Concise status or progress content placed in `CardAction` beside the trailing chevron."
    },
    "defaultExpanded": {
      "type": "boolean",
      "description": "Initial uncontrolled expanded state.",
      "default": true
    },
    "isExpanded": {
      "type": "boolean",
      "description": "Controlled expanded state; provide when the application owns disclosure state."
    },
    "persistenceKey": {
      "type": "string",
      "description": "Optional key for persisting expanded state in `localStorage` under `kit:card:<key>`."
    },
    "expandLabel": {
      "type": "string",
      "description": "Accessible name of the toggle button while collapsed.",
      "default": "Show details"
    },
    "collapseLabel": {
      "type": "string",
      "description": "Accessible name of the toggle button while expanded.",
      "default": "Hide details"
    },
    "titleSize": {
      "type": "string",
      "enum": [
        "default",
        "large"
      ],
      "description": "Heading size forwarded to `CardTitle`.",
      "default": "default"
    },
    "divided": {
      "type": "boolean",
      "description": "Renders a hairline divider between header and content when expanded.",
      "default": true
    },
    "children": {
      "x-kit": "node",
      "description": "Body content rendered inside `CardContent` when expanded; unmounted when collapsed."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "title",
    "children"
  ]
}
```

### Events

```json
[
  {
    "name": "onExpandedChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `collapsible-card/with-summary-badge` — Places a concise status chip beside the trailing chevron so key context stays visible when collapsed. (documented: Prop summary is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.
