# Textarea

> Multi-line native text input styled like Input; grows with its content.

- Status: **stable**
- Category: Forms
- Import: `import { Textarea } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/textarea

Multi-line text input: a native `<textarea>` (every textarea prop and
`ref`) styled like Input. It starts at `rows` lines, or at one without `rows`, and
grows with its content. A browser without `field-sizing` keeps it at `rows` lines, or four.

For new forms with a label and validation, use `<TextField multiline>`.

## When to use

- Notes, descriptions and comments — free text longer than one line.

## When not to use

- Rich text (mentions, formatting) — use the document editor.
- New forms with label + validation — use `<TextField multiline>`.

## Keyboard

- Tab — move focus
- Enter — new line

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `rows` | `number` |  | Lines the empty field has room for; longer text makes it grow. Without it the field starts at one line, or at four in a browser that cannot grow it. The room is measured with the Kit's own padding: a class with more padding, such as `py-4`, takes it from the lines. |
| `size` | `ControlSize` | `"md"` | Control size for the textarea; choose a compact size in dense layouts or a larger size for touch targets. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for the textarea; choose the variant that matches its context and emphasis. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Default

Shows Textarea with its default props. Use it for notes, descriptions and comments — free text longer than one line.

Usage fragment · Supply the application values shown below.

```tsx
<Label htmlFor="notes">Notes</Label>
<Textarea id="notes" placeholder="Add a note…" />
```

### Rows

`rows` sets how many lines the empty field has room for. Without it the field starts at one line. Both grow with their text.

Usage fragment · Supply the application values shown below.

```tsx
<Textarea aria-label="Short reply" />
<Textarea aria-label="Description" rows={5} />
```

### States

Compares the available states of Textarea. Use it for notes, descriptions and comments — free text longer than one line.

Usage fragment · Supply the application values shown below.

```tsx
<Textarea aria-invalid />
<Textarea disabled />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [Input](https://kit.revido.co/components/input.md)
- [TextField](https://kit.revido.co/components/text-field.md)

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
    "rows": {
      "type": "number",
      "description": "Lines the empty field has room for; longer text makes it grow. Without it the field starts at one line, or at four in a browser that cannot grow it. The room is measured with the Kit's own padding: a class with more padding, such as `py-4`, takes it from the lines."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "Control size for the textarea; choose a compact size in dense layouts or a larger size for touch targets.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the textarea; choose the variant that matches its context and emphasis.",
      "default": "default"
    },
    "children": {
      "x-kit": "node"
    },
    "defaultChecked": {
      "type": "boolean"
    },
    "defaultValue": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        },
        {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      ]
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "rel": {
      "type": "string"
    },
    "disabled": {
      "type": "boolean"
    },
    "form": {
      "type": "string"
    },
    "name": {
      "type": "string"
    },
    "readOnly": {
      "type": "boolean"
    },
    "required": {
      "type": "boolean"
    },
    "value": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        {
          "type": "number"
        }
      ]
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `textarea/rows#short-reply` — `rows` sets how many lines the empty field has room for. Without it the field starts at one line. Both grow with their text.
- `textarea/rows#description` — `rows` sets how many lines the empty field has room for. Without it the field starts at one line. Both grow with their text.
- `textarea/states#textarea` — Compares the available states of Textarea. Use it for notes, descriptions and comments — free text longer than one line.
- `textarea/states#textarea-2` — Compares the available states of Textarea. Use it for notes, descriptions and comments — free text longer than one line.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
