# DescriptionList

> Read-only terms and details as a semantic definition list: one column in a narrow container, two from the container's md width. Long values wrap and empty details show a dash that screen readers announce as None.

- Status: **beta**
- Category: Data display
- Import: `import { DescriptionList } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/description-list

Read-only terms and details for a settings or summary card: a semantic `<dl>` with `<dt>` and `<dd>` pairs.
One column when its container is narrow, two columns from the container's `md` width, so it fits a card in a
sidebar layout as well as a full page. Pass `columns` to ask for two columns in a narrower container or three in a wide one. Long values wrap instead of overflowing. Empty details show an em dash
that screen readers announce as "None".

Use it inside `CardContent` for connection status, account details and similar facts. Not for editing (use
`PropertyGrid` with property controls in a record drawer), not for dashboard numbers (use `StatGroup` or
`StatCard`), and not for tabular data (use `DataTable`).

## When to use

- Facts on a settings or summary card: connection status, account details, billing contacts.
- Short read-only pairs where the value may be a Badge, a Link or plain text.

## When not to use

- Editable properties of a record — use PropertyGrid with PropertyField in a RecordDrawer.
- Headline numbers — use StatGroup or StatCard.
- Rows and columns of comparable records — use DataTable.

## Keyboard

- A DescriptionList is not interactive. Tab reaches only the links and buttons you place in a value.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `readonly DescriptionListItem[]` |  | The terms and details, in reading order. They fill rows left to right once there is room for two columns. |
| `columns` | `DescriptionListColumns` | `"auto"` | How many columns to use, decided by the list's own container width. `"auto"` (default): one column, two from `md` (28rem). `1`: always one. `2`: two from `xs` (20rem), for a half-width column of a drawer. `3`: two from `xs`, three from `xl` (36rem). |
| `layout` | `"stacked" \| "inline"` | `"stacked"` | `stacked`: each term above its value. `inline`: terms in one column, values aligned in the next; `columns` does not apply. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { DescriptionList } from "@revido/kit";

export function Example() {
  return (
    <DescriptionList items={[{ term: "Status", details: "Paid" }, { term: "Due date", details: "12 October" }]} />
  );
}
```

## Examples

### In a settings card

Inside CardContent: the card owns the padding and the list adds none. Values can hold a Badge, a Link or a Button.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <CardHeader>
    <CardTitle>Tally</CardTitle>
    <CardDescription>The accounting organisation invoices are sent to.</CardDescription>
  </CardHeader>
  <CardContent>
    <DescriptionList
      items={[
        { term: "Organisation", details: "Revido Studio B.V." },
        { term: "Status", details: <Badge tone="success">Connected</Badge> },
        { term: "Connected by", details: "sam@trailhead.example" },
        { term: "Last synced", details: "24 Nov 2026, 09:12" },
      ]}
    />
  </CardContent>
</Card>
```

### Columns in a narrow container

columns={2} gives two columns from a 20rem container (a half-width drawer column); columns={3} adds a third from 36rem.

Usage fragment · Supply the application values shown below.

```tsx
<DescriptionList columns={2} items={items} />
```

### Term beside value

layout="inline" puts short terms in one column and lines the values up in the next.

Usage fragment · Supply the application values shown below.

```tsx
<DescriptionList layout="inline" items={items} />
```

### Long and empty values

A value that cannot break at a space wraps inside its column instead of widening the list. Missing values show a dash and are read as None.

Usage fragment · Supply the application values shown below.

```tsx
<DescriptionList
  items={[
    { term: "Callback URL", details: callbackUrl },
    { term: "Billing contact", details: null },
    { term: "Open invoices", details: 0 },
  ]}
/>
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `text-body`
- `text-xs`

## Related

- [PropertyGrid](https://kit.revido.co/components/property-grid.md)
- [StatGroup](https://kit.revido.co/components/stat-group.md)
- [Card](https://kit.revido.co/components/card.md)
- [Badge](https://kit.revido.co/components/badge.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "term": {
            "type": "string",
            "description": "What the details describe, for example \"Organisation\". Shown quietly above the details."
          },
          "details": {
            "x-kit": "node",
            "description": "The value: text, a Badge, a Link or any inline content. `null`, `undefined`, `false`, `\"\"` and whitespace-only text count as empty; `0` does not."
          }
        },
        "required": [
          "term"
        ],
        "additionalProperties": false
      },
      "description": "The terms and details, in reading order. They fill rows left to right once there is room for two columns."
    },
    "columns": {
      "anyOf": [
        {
          "type": "number",
          "const": 1
        },
        {
          "type": "number",
          "const": 2
        },
        {
          "type": "number",
          "const": 3
        },
        {
          "type": "string",
          "const": "auto"
        }
      ],
      "description": "How many columns to use, decided by the list's own container width. `\"auto\"` (default): one column, two from `md` (28rem).\n`1`: always one. `2`: two from `xs` (20rem), for a half-width column of a drawer. `3`: two from `xs`, three from `xl` (36rem).",
      "default": "auto"
    },
    "layout": {
      "type": "string",
      "enum": [
        "stacked",
        "inline"
      ],
      "description": "`stacked`: each term above its value. `inline`: terms in one column, values aligned in the next; `columns` does not apply.",
      "default": "stacked"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "items"
  ]
}
```

## Candidates

- `description-list/sample` — A short, complete DescriptionList.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
