# Label

> Field label: 12px medium text, wired automatically inside React Aria fields.

- Status: **stable**
- Category: Forms
- Import: `import { Label } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/label

Field label (12px, medium, secondary text by default; `tone="muted"` for tertiary text, `size="md"` for body size). Inside a React Aria field
(TextField, Select, …) it is wired automatically; on its own it is a plain
`<label>` — pass `htmlFor`, as with the old shadcn Label.

An explicit `htmlFor` always wins: the label renders as a native `<label>`
and ignores any surrounding React Aria label slot, so a `<Label htmlFor>`
next to a `RadioGroupItem` stays linked to that item, not to the group.

Pass `isRequired` to show the required `*` marker.

Not for headings or section titles; use text styles for those.

## When to use

- Naming a form control — every input needs a visible label or an aria-label.
- Inside TextField/Select etc. (wired automatically), or with `htmlFor` next to a bare Input.

## When not to use

- Section titles or headings — use heading text styles.
- Helper text — use the field description.

## Keyboard

- The text label adds no focus stop; Tab reaches any associated control.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `isRequired` | `boolean` |  | Marks the field as required: appends a destructive `*`. Visual only — set `isRequired` on the control (TextField, Select, …) for `aria-required` and validation; TextField forwards its own `isRequired` here. |
| `required` | `boolean` |  | Radix compatibility: prefer `isRequired`. |
| `size` | `"sm" \| "md"` | `"sm"` | Text size. `sm` is 12px (`text-xs`); `md` is body size (`text-body`). |
| `tone` | `"default" \| "muted"` | `"default"` | Text colour. `default` is secondary text; `muted` is the tertiary text token, which resolves to the same colour as the old `text-muted-foreground` override in light and dark. |
| `elementType` | `string` |  |  |
| `render` | `DOMRenderFunction<"label", undefined>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Required

`isRequired` appends a destructive `*`. It is visual only: also set `isRequired` on the control for `aria-required` and validation. TextField, Select and the other Kit fields show the marker automatically.

Usage fragment · Supply the application values shown below.

```tsx
<Label htmlFor="email" isRequired>Email</Label>
<Input id="email" type="email" required />

{/* Kit fields show the marker from their own isRequired */}
<TextField label="Company" isRequired />
```

### Tone and size

`tone="muted"` is tertiary text (the same colour apps used to get from `text-muted-foreground`); `size="md"` is body size. Use these instead of `className` overrides.

Usage fragment · Supply the application values shown below.

```tsx
<Label>Default label</Label>
<Label tone="muted">Muted label</Label>
<Label size="md">Body-size label</Label>
```

### With an input

Bare Input + Label pair, linked with `htmlFor`/`id`.

Usage fragment · Supply the application values shown below.

```tsx
<Label htmlFor="email">Email</Label>
<Input id="email" type="email" />
```

### Plain label

Start with the default label, and add a tone or size only when the layout asks for one.

Usage fragment · Supply the application values shown below.

```tsx
<Label>Client name</Label>
```

## Tokens

- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [TextField](https://kit.revido.co/components/text-field.md)
- [Input](https://kit.revido.co/components/input.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "isRequired": {
      "type": "boolean",
      "description": "Marks the field as required: appends a destructive `*`. Visual only — set\n`isRequired` on the control (TextField, Select, …) for `aria-required` and\nvalidation; TextField forwards its own `isRequired` here."
    },
    "required": {
      "type": "boolean",
      "description": "Radix compatibility: prefer `isRequired`."
    },
    "tone": {
      "type": "string",
      "enum": [
        "default",
        "muted"
      ],
      "description": "Text colour. `default` is secondary text; `muted` is the tertiary text\ntoken, which resolves to the same colour as the old `text-muted-foreground`\noverride in light and dark.",
      "default": "default"
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md"
      ],
      "description": "Text size. `sm` is 12px (`text-xs`); `md` is body size (`text-body`).",
      "default": "sm"
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "form": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `label/tone-and-size#default-label` — `tone="muted"` is tertiary text (the same colour apps used to get from `text-muted-foreground`); `size="md"` is body size. Use these instead of `className` overrides.
- `label/tone-and-size#muted` — `tone="muted"` is tertiary text (the same colour apps used to get from `text-muted-foreground`); `size="md"` is body size. Use these instead of `className` overrides.
- `label/tone-and-size#md` — `tone="muted"` is tertiary text (the same colour apps used to get from `text-muted-foreground`); `size="md"` is body size. Use these instead of `className` overrides.
- `label/plain-label` — Start with the default label, and add a tone or size only when the layout asks for one.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
