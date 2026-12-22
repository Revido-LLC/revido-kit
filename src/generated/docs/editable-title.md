# EditableTitle

> Inline record title — always-on input or click-to-edit for peek headers.

- Status: **stable**
- Category: Forms
- Import: `import { EditableTitle } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/editable-title

Inline record title editor for peek headers and create forms.

`mode="input"` keeps the field always editable (create / expanded).
`mode="clickToEdit"` shows the title as text until clicked (compact peek).
Enter commits and restores trigger focus. Escape restores the starting
title and trigger focus. Use commitMode="blur" to keep drafts local until
committed. The default reports each change, including an Escape rollback.

## When to use

- Record names in peek / sheet headers.
- Long names in one-row headers — use compact input with truncate and maxRows.
- Create forms where the name is the primary field.

## When not to use

- Ordinary form fields — use TextField.
- Read-only titles — use a plain heading.

## Keyboard

- Enter — commit (blur) in click-to-edit
- Escape — cancel edit mode in click-to-edit

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(value: string) => void` |  | Receive changes from the editable title; use it to update controlled application state. |
| `value` (required) | `string` |  | Controlled value displayed by the editable title; provide it when the application owns the current value. |
| `align` | `"center" \| "end" \| "start"` | `"start"` | Keep this alignment in both the displayed title and the editable field. |
| `aria-label` | `string` |  | Accessible name when the visible value is empty. |
| `autoFocus` | `boolean` |  | Focus editable title when it mounts; use it when editing should begin immediately. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `commitMode` | `"change" \| "blur"` | `"change"` | In click-to-edit, emit changes on Enter or blur instead of on each keystroke. |
| `disabled` | `boolean` |  | Disable interaction with the editable title; use it when the action is unavailable. |
| `inputRef` | `Ref<HTMLTextAreaElement>` |  | Optional external ref to the textarea. |
| `maxRows` | `number` | `1` | Maximum visible lines while a focused input grows; longer text scrolls. Input mode only. |
| `mode` | `EditableTitleMode` | `"clickToEdit"` | Always-visible input, or click-to-edit (shows a button until activated). |
| `onBlur` | `(() => void)` |  | Handle blur from the editable title; provide it when the application needs to respond to that interaction. |
| `onKeyDown` | `((event: KeyboardEvent<HTMLTextAreaElement>) => void)` |  | Handle key Down from the editable title; provide it when the application needs to respond to that interaction. |
| `placeholder` | `string` |  | Hint shown before a value is entered; use it to suggest the expected editable title input. |
| `size` | `"sm" \| "md" \| "lg" \| "default" \| "compact"` | `"default"` | \`compact\` matches a one-row record header (no breadcrumb), where the title shares the toolbar row. |
| `truncate` | `boolean` | `false` | Show a one-line ellipsis while blurred; focus reveals the full editable value. |
| `variant` | `ControlVariant` | `"ghost"` | Visual treatment for the editable title; choose the variant that matches its context and emphasis. |

## Examples

### Click to edit

Shows click to edit with EditableTitle. Use it for record names in peek / sheet headers.

Runnable example

```tsx
"use client";

import { useState } from "react";
import { EditableTitle } from "@revido/kit";

export default function PreviewTitle() {
  const [value, setValue] = useState("Acme rollout");
  return <div className="grid w-full max-w-(--size-step-80) justify-items-center">
    <EditableTitle size="sm" commitMode="blur" align="center" value={value} onChange={setValue} placeholder="Project name" className="w-full" />
  </div>;
}
```

### Always input

Shows always input with EditableTitle. Use it for record names in peek / sheet headers.

Usage fragment · Supply the application values shown below.

```tsx
<EditableTitle mode="input" value={name} onChange={setName} autoFocus />
```

### Long name in a one-row header

The resting title uses one ellipsized line; focus reveals the full name and grows to two lines before scrolling.

Usage fragment · Supply the application values shown below.

```tsx
<EditableTitle mode="input" size="compact" maxRows={2} truncate value={name} onChange={setName} />
```

## Tokens

- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))

## Related

- [TextField](https://kit.revido.co/components/text-field.md)
- [Sheet](https://kit.revido.co/components/sheet.md)
- [Peek](https://kit.revido.co/components/peek.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "mode": {
      "type": "string",
      "enum": [
        "input",
        "clickToEdit"
      ],
      "description": "Always-visible input, or click-to-edit (shows a button until activated).",
      "default": "clickToEdit"
    },
    "align": {
      "type": "string",
      "enum": [
        "center",
        "end",
        "start"
      ],
      "description": "Keep this alignment in both the displayed title and the editable field.",
      "default": "start"
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "default",
        "compact"
      ],
      "description": "\\`compact\\` matches a one-row record header (no breadcrumb), where the title shares the toolbar row.",
      "default": "default"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the editable title; choose the variant that matches its context and emphasis.",
      "default": "ghost"
    },
    "maxRows": {
      "type": "number",
      "description": "Maximum visible lines while a focused input grows; longer text scrolls. Input mode only.",
      "default": 1
    },
    "truncate": {
      "type": "boolean",
      "description": "Show a one-line ellipsis while blurred; focus reveals the full editable value.",
      "default": false
    },
    "value": {
      "type": "string",
      "description": "Controlled value displayed by the editable title; provide it when the application owns the current value."
    },
    "commitMode": {
      "type": "string",
      "enum": [
        "change",
        "blur"
      ],
      "description": "In click-to-edit, emit changes on Enter or blur instead of on each keystroke.",
      "default": "change"
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown before a value is entered; use it to suggest the expected editable title input."
    },
    "disabled": {
      "type": "boolean",
      "description": "Disable interaction with the editable title; use it when the action is unavailable."
    },
    "autoFocus": {
      "type": "boolean",
      "description": "Focus editable title when it mounts; use it when editing should begin immediately."
    },
    "inputRef": {
      "x-kit-unsupported": "React refs point to mounted objects; wire them in the app.",
      "description": "Optional external ref to the textarea."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "value"
  ]
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "type": "string"
    }
  },
  {
    "name": "onBlur",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onKeyDown",
    "payload": {
      "x-kit-unsupported": "KeyboardEvent<HTMLTextAreaElement> contains browser objects; bind the event in the app."
    }
  }
]
```

## Candidates

- `editable-title/record-drawer/rename-in-place` — Let people click the title to rename the record without opening a form.

## Unsupported props

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onBlur` — Event handlers are not settable props; use component events/actions with an app binding.
- `onKeyDown.payload` — KeyboardEvent<HTMLTextAreaElement> contains browser objects; bind the event in the app.
- `onKeyDown` — Event handlers are not settable props; use component events/actions with an app binding.
- `inputRef` — React refs point to mounted objects; wire them in the app.
