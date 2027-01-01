# ComposerSurface

> The composer's sheet without an editor, for a prepared reply shown as text.

- Status: **beta**
- Category: Layout
- Import: `import { ComposerSurface } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/composer-surface

The composer's sheet without an editor: a prepared reply as plain text, with Edit and Send. Put an
`EditorComposer` with the same `elevation`, `header` and heights in its place to edit it; with
`elevation="raised"` nothing moves. It never loads the editor.

## When to use

- A prepared reply with Edit and Send.

## When not to use

- Writing: use EditorComposer.
- Other content: use Card.

## Keyboard

- Tab moves through the header and footer controls.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The text. A string becomes paragraphs at each empty line, as in the editor. |
| `elevation` | `"flat" \| "raised"` | `"flat"` | `raised` floats below a thread or on a page. |
| `footer` | `{ left?: ReactNode; right?: ReactNode; }` |  | Quiet tools at the start and actions, such as Edit and Send, at the end. |
| `header` | `ReactNode` |  | Above the text: a status line, then up to three rows such as recipients. Rows bring their own lines. |
| `maxHeight` | `number \| string` | `480 pixels, and at most 40% of the window's height` | Maximum text height; longer text scrolls. CSS pixels, or a CSS length such as `"36dvh"`. Give EditorComposer the same. |
| `minHeight` | `number` | `64` | Minimum text height in CSS pixels. Give EditorComposer the same. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { ComposerSurface, Textarea } from "@revido/kit";

export function Example() {
  return (
    <ComposerSurface header="New message">
      <Textarea aria-label="Message" variant="ghost" />
    </ComposerSurface>
  );
}
```

## Examples

### Prepared reply

Edit puts an EditorComposer with the same elevation and header in its place; the text does not move.

Usage fragment · Supply the application values shown below.

```tsx
{isEditing ? (
  <EditorComposer elevation="raised" aria-label="Reply" header={status} value={draft} onChange={({ json }) => setDraft(json)} sendAction={{ onPress: send, label: "Send", showLabel: true }} />
) : (
  <ComposerSurface elevation="raised" header={status} footer={{ right: <><Button variant="ghost" onPress={edit}>Edit</Button><Button onPress={send}>Send<ArrowUp aria-hidden /></Button></> }}>
    {text}
  </ComposerSurface>
)}
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--radius-dialog` — Dialogs and sheets. (1rem)

## Related

- [EditorComposer](https://kit.revido.co/components/editor-composer.md)
- [DraftStatus](https://kit.revido.co/components/draft-status.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`, `header`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "The text. A string becomes paragraphs at each empty line, as in the editor."
    },
    "elevation": {
      "type": "string",
      "enum": [
        "flat",
        "raised"
      ],
      "description": "`raised` floats below a thread or on a page.",
      "default": "flat"
    },
    "header": {
      "x-kit": "node",
      "description": "Above the text: a status line, then up to three rows such as recipients. Rows bring their own lines."
    },
    "footer": {
      "type": "object",
      "properties": {
        "left": {
          "x-kit": "node"
        },
        "right": {
          "x-kit": "node"
        }
      },
      "additionalProperties": false,
      "description": "Quiet tools at the start and actions, such as Edit and Send, at the end."
    },
    "minHeight": {
      "type": "number",
      "description": "Minimum text height in CSS pixels. Give EditorComposer the same.",
      "default": 64
    },
    "maxHeight": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ],
      "description": "Maximum text height; longer text scrolls. CSS pixels, or a CSS length such as `\"36dvh\"`. Give EditorComposer the\nsame.",
      "default": 480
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
    "children"
  ]
}
```

## Candidates

- `composer-surface/sample` — A short, complete ComposerSurface.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
