# InlineAddRow

> Inline creation at the end of a related-item list, with retained drafts and an optional full form.

- Status: **stable**
- Category: Actions
- Import: `import { InlineAddRow } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/inline-add-row

Ghost add row at the end of a WorkItemList. Press to enter a name; Enter
creates and keeps the empty field focused for the next record. Escape closes
without writing; blur does not submit. Empty names and duplicate pending
submissions are ignored; failures retain drafts and announce an error.
Name-only creation requires onCreate; without it the row opens the full form.
Not for complex validation or mandatory additional fields: use a drawer form.

## When to use

- Create several child records using only their names.
- Keep a section-header add action while sharing its inline editor state.

## When not to use

- Records require multiple fields before creation: open the canonical form.

## Keyboard

- Enter creates and keeps the field open for the next item.
- Escape closes without creating; blur never submits.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  | Visible ghost-row action and accessible field label, e.g. "Add task". |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `compact` | `boolean` | `false` | Use the denser presentation of inline add row; enable it in narrow or information-dense layouts. |
| `fullFormLabel` | `string` |  | Text for the full Form control in the inline add row; customize it for the surrounding action. |
| `hideTrigger` | `boolean` | `false` | A section can own the trigger while this component owns the draft. |
| `isOpen` | `boolean` |  | Controlled editor state, for a collection's section-header add action. |
| `onCreate` | `((name: string) => void \| Promise<void>)` |  | Creates by name. Reject to keep the draft for retry. |
| `onOpenChange` | `((open: boolean) => void)` |  | Receive open changes from the inline add row; use it to synchronize controlled state. |
| `onOpenFullForm` | `(() => void)` |  | Optional canonical form for details beyond the name. |
| `placeholder` | `string` |  | Hint shown before a value is entered; use it to suggest the expected inline add row input. |

## Examples

### Create repeatedly

Shows create repeatedly with InlineAddRow. Use it to create several child records using only their names.

Usage fragment · Supply the application values shown below.

```tsx
<InlineAddRow label="Add task" onCreate={createTask} onOpenFullForm={openTaskForm} compact />
```

### Failed draft

Shows failed draft with InlineAddRow. Use it to create several child records using only their names.

Usage fragment · Supply the application values shown below.

```tsx
<InlineAddRow label="Add task" onCreate={createTask} />
```

### Full form only

Shows full form only with InlineAddRow. Use it to create several child records using only their names.

Usage fragment · Supply the application values shown below.

```tsx
<InlineAddRow label="Add feature" onOpenFullForm={openFeatureForm} />
```

### Controlled editor

A section header can own the trigger while InlineAddRow owns the draft: isOpen and onOpenChange synchronize it, and hideTrigger removes the duplicate row action.

Usage fragment · Supply the application values shown below.

```tsx
const [open, setOpen] = useState(false);
<Button variant="outline" size="sm" onPress={() => setOpen(!open)}>Add task</Button>
<InlineAddRow label="Add task" onCreate={createTask} isOpen={open} onOpenChange={setOpen} hideTrigger />
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `h-control`
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [WorkItemRow](https://kit.revido.co/components/work-item-row.md)
- [WorkItemList](https://kit.revido.co/components/work-item-list.md)
- [TextField](https://kit.revido.co/components/text-field.md)
- [Button](https://kit.revido.co/components/button.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string",
      "description": "Visible ghost-row action and accessible field label, e.g. \"Add task\"."
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown before a value is entered; use it to suggest the expected inline add row input."
    },
    "fullFormLabel": {
      "type": "string",
      "description": "Text for the full Form control in the inline add row; customize it for the surrounding action."
    },
    "compact": {
      "type": "boolean",
      "description": "Use the denser presentation of inline add row; enable it in narrow or information-dense layouts.",
      "default": false
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "isOpen": {
      "type": "boolean",
      "description": "Controlled editor state, for a collection's section-header add action."
    },
    "hideTrigger": {
      "type": "boolean",
      "description": "A section can own the trigger while this component owns the draft.",
      "default": false
    }
  },
  "additionalProperties": false,
  "required": [
    "label"
  ]
}
```

### Events

```json
[
  {
    "name": "onCreate",
    "payload": {
      "type": "string"
    }
  },
  {
    "name": "onOpenFullForm",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `inline-add-row/full-form-only` — Shows full form only with InlineAddRow. Use it to create several child records using only their names.

## Unsupported props

- `onCreate` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenFullForm` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
