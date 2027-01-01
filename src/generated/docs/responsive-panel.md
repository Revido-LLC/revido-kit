# ResponsivePanel

> An inline detail or composer panel that becomes a focus-contained phone dialog.

- Status: **beta**
- Category: Layout
- Import: `import { ResponsivePanel } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/responsive-panel

Responsive presentation and focus containment, without owning data or save policy. In a `KitViewportScope` it follows that region, and covers it while it is a modal.

## When to use

- Keep the same editor or detail content on desktop and phone

## When not to use

- Always-modal forms: use Sheet or Dialog

## Keyboard

- Tab stays within an active phone panel
- Escape invokes the consumer's dismissal policy
- Closing restores focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  | Accessible name of the panel. |
| `active` | `boolean` | `true` | Open content becomes a modal on small screens; desktop remains in the document layout. |
| `modalBelow` | `"sm" \| "md" \| false` | `"sm"` | Width below which the panel is a modal; `false` for never. |
| `onDismiss` | `(() => void)` |  | Called when Escape is pressed in the modal panel. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
"use client";

import { ResponsivePanel, DescriptionList } from "@revido/kit";
import { useState } from "react";

export function Example() {
  const [active, setActive] = useState(true);

  return (
    <ResponsivePanel label="Details" active={active} onDismiss={() => setActive(false)}>
      <DescriptionList items={[{ term: "Status", details: "Paid" }]} />
    </ResponsivePanel>
  );
}
```

## Examples

### Inline content

Shows inline content with ResponsivePanel. Use it to keep the same editor or detail content on desktop and phone.

Usage fragment · Supply the application values shown below.

```tsx
<ResponsivePanel label="Message editor" active={open} onDismiss={close}>…</ResponsivePanel>
```

## Tokens

- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `z-modal`

## Related

- [Sheet](https://kit.revido.co/components/sheet.md)
- [ChatComposerShell](https://kit.revido.co/components/chat-composer-shell.md)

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
    "label": {
      "type": "string",
      "description": "Accessible name of the panel."
    },
    "active": {
      "type": "boolean",
      "description": "Open content becomes a modal on small screens; desktop remains in the document layout.",
      "default": true
    },
    "modalBelow": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "sm",
            "md"
          ]
        },
        {
          "type": "boolean",
          "const": false
        }
      ],
      "description": "Width below which the panel is a modal; `false` for never.",
      "default": "sm"
    },
    "children": {
      "x-kit": "node"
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
    "label"
  ]
}
```

### Events

```json
[
  {
    "name": "onDismiss",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `responsive-panel/sample` — A short, complete ResponsivePanel.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onDismiss` — Event handler; use component events/actions with an app binding.
