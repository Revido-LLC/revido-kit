# PropertyEditor

> A compact rich-text rail value that expands on focus while keeping the editor and draft mounted.

- Status: **stable**
- Category: Forms
- Import: `import { PropertyEditor } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/property-editor

Compact rich-text value surface for a PropertyField. Its content grows in
the space the parent provides without unmounting the editor or its draft.
Pass Editor from the Kit /editor entry as its child; the surface itself
does not load that optional engine. Use the regular Editor surface for
descriptions and documents, and a Dialog for comfortable expanded editing.

## When to use

- Steps or short rich-text notes in a PropertyField row.
- Keep the full editor optional by importing it from the Kit /editor entry.

## When not to use

- Long descriptions or documents — use Editor without this compact surface.

## Keyboard

- Tab — focus the child editor
- The child editor owns typing and formatting shortcuts

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `ControlSize` | `"sm"` | Control size for the property editor; choose a compact size in dense layouts or a larger size for touch targets. |
| `variant` | `ControlVariant` | `"ghost"` | Visual treatment for the property editor; choose the variant that matches its context and emphasis. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Editable rich-text value

Shows editable rich-text value with PropertyEditor. Use it for steps or short rich-text notes in a PropertyField row.

Usage fragment · Supply the application values shown below.

```tsx
import { PropertyField, PropertyEditor } from "@revido/kit";
import { Editor } from "@revido/kit/editor";
<PropertyField label="Steps"><PropertyEditor><Editor aria-label="Steps to replicate" defaultMarkdown={steps} onChange={onChange} /></PropertyEditor></PropertyField>
```

### Read-only preview

Shows read-only preview with PropertyEditor. Use it for steps or short rich-text notes in a PropertyField row.

Usage fragment · Supply the application values shown below.

```tsx
<PropertyEditor><Editor aria-label="Steps to replicate" defaultMarkdown={steps} readOnly /></PropertyEditor>
```

## Tokens

- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))

## Related

- [PropertyField](https://kit.revido.co/components/property-field.md)
- [Editor](https://kit.revido.co/components/editor.md)
- [Dialog](https://kit.revido.co/components/dialog.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "Control size for the property editor; choose a compact size in dense layouts or a larger size for touch targets.",
      "default": "sm"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the property editor; choose the variant that matches its context and emphasis.",
      "default": "ghost"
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
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `property-editor/editable-rich-text-value` — Shows editable rich-text value with PropertyEditor. Use it for steps or short rich-text notes in a PropertyField row. (documented: Prop defaultMarkdown is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
