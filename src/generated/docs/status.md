# Status

> Shows a status from one defineStatuses, so its words and color are the same on every screen.

- Status: **stable**
- Category: Data display
- Import: `import { Status } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/status

The status of something, looking the same wherever it shows. The words and colors live in one `defineStatuses`, so a
screen never picks a color by itself. For a kind instead of a state (a tag, a type) use Badge with a category tone.

## When to use

- The state of anything: an invoice, a task, a deployment, a member.
- Choices for a status: options() gives Select, PropertySelect and filters the same words and glyphs.

## When not to use

- A kind instead of a state (a tag, a type) — use Badge with a category tone.
- A message about a problem — use Notice.

## Keyboard

- Adds no focus stop; the status is read as its words.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `of` (required) | `StatusSet<string>` |  | The statuses, from `defineStatuses`. |
| `value` (required) | `string` |  | The value to show. One the definition does not have reads as its own words, in gray. |
| `size` | `"md" \| "sm"` | `"md", and for a label "sm", the height of a line of text` | Height of the badge. |
| `variant` | `"badge" \| "label"` | `` "label" for a workflow (a status with a `category`), otherwise "badge" `` | `badge` is a tinted chip, `label` a glyph or dot with plain text for dense lists. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { Status, defineStatuses } from "@revido/kit";

export function Example() {
  const invoiceStatuses = defineStatuses({
    draft: { label: "Draft", tone: "neutral" },
    paid: { label: "Paid", tone: "success" },
  });

  return (
    <Status of={invoiceStatuses} value="paid" />
  );
}
```

## Examples

### One definition

Define the statuses next to their type. A value the definition does not have, such as one a newer server sends, reads as its own words in gray.

Usage fragment · Supply the application values shown below.

```tsx
// invoice-status.ts, next to the type
export const invoiceStatuses = defineStatuses({
  draft: { label: "Draft" },
  sent: { label: "Sent", tone: "info" },
  paid: { label: "Paid", tone: "success" },
  overdue: { label: "Overdue", tone: "danger" },
});

// any screen
<Status of={invoiceStatuses} value={invoice.status} />
```

### Workflow

With a `category` the status gets the glyph of a work item. `variant="badge"` puts it in a chip.

Usage fragment · Supply the application values shown below.

```tsx
export const taskStatuses = defineStatuses({
  todo: { label: "To do", category: "todo" },
  doing: { label: "In progress", category: "in-progress" },
  review: { label: "In review", category: "in-review" },
  done: { label: "Done", category: "done" },
});

<Status of={taskStatuses} value={task.status} />
<Status of={taskStatuses} value={task.status} variant="badge" />
```

### Choosing one

The same definition fills a picker.

Usage fragment · Supply the application values shown below.

```tsx
<PropertySelect label="Status" value={task.status} onChange={setStatus} options={taskStatuses.options()} />
```

## Tokens

- `--badge-success` — Opaque success soft badge surface, including overlaid counts. (color-mix(in srgb, oklch(0.74 0.15 150) 10.5%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 150) 18%, oklch(0.165 0.005 75)))
- `--badge-warning` — Opaque warning soft badge surface, including overlaid counts. (color-mix(in srgb, oklch(0.82 0.15 80) 12%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 80) 18%, oklch(0.165 0.005 75)))
- `--badge-danger` — Opaque destructive soft badge surface, including overlaid counts. (color-mix(in srgb, oklch(0.68 0.15 27) 9%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 27) 18%, oklch(0.165 0.005 75)))
- `--badge-info` — Opaque info soft badge surface, including overlaid counts. (color-mix(in srgb, oklch(0.7 0.15 245) 9%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 245) 18%, oklch(0.165 0.005 75)))
- `--badge-neutral` — Opaque neutral soft badge surface, including overlaid counts. (color-mix(in srgb, oklch(0.13 0.0044 75) 3.5%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(1 0 75) 9%, oklch(0.165 0.005 75)))

## Related

- [Badge](https://kit.revido.co/components/badge.md)
- [StatusIcon](https://kit.revido.co/components/status-icon.md)
- [PropertySelect](https://kit.revido.co/components/property-select.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "of": {
      "type": "object",
      "properties": {
        "values": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Every value, in the order of the definition."
        },
        "get": {
          "x-kit-unsupported": "Function or render prop; needs app code.",
          "description": "Label, tone and category of a value. An unknown one is neutral and reads as its own words."
        },
        "label": {
          "x-kit-unsupported": "Function or render prop; needs app code."
        },
        "has": {
          "x-kit-unsupported": "Function or render prop; needs app code.",
          "description": "For values from a server or an address."
        },
        "options": {
          "x-kit-unsupported": "Function or render prop; needs app code.",
          "description": "Choices for Select, PropertySelect and filters, with the same glyph or color."
        }
      },
      "required": [
        "values",
        "get",
        "label",
        "has",
        "options"
      ],
      "additionalProperties": false,
      "description": "The statuses, from `defineStatuses`."
    },
    "value": {
      "type": "string",
      "description": "The value to show. One the definition does not have reads as its own words, in gray."
    },
    "variant": {
      "type": "string",
      "enum": [
        "badge",
        "label"
      ],
      "description": "`badge` is a tinted chip, `label` a glyph or dot with plain text for dense lists.",
      "default": "label"
    },
    "size": {
      "type": "string",
      "enum": [
        "md",
        "sm"
      ],
      "description": "Height of the badge."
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
    "of",
    "value"
  ]
}
```

## Candidates

- `status/one-definition` — Define the statuses next to their type. A value the definition does not have, such as one a newer server sends, reads as its own words in gray. (documented: Example requires local variables, functions or state.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `of.get` — Function or render prop; needs app code.
- `of.label` — Function or render prop; needs app code.
- `of.has` — Function or render prop; needs app code.
- `of.options` — Function or render prop; needs app code.
