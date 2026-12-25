# Switch

> 32×18 pill toggle that turns cobalt when on, for settings that apply immediately.

- Status: **stable**
- Category: Forms
- Import: `import { Switch } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/switch

An on/off toggle for settings that take effect immediately: a 32×18 pill
track that turns cobalt when on. Pass `children` for a clickable label.

Use for preferences and feature toggles that save on change. Not for form
fields that are submitted later (use Checkbox) or for choosing between
views (use segmented Tabs).

Accepts the Radix props the ERP used (`checked`, `defaultChecked`,
`onCheckedChange`, `disabled`) so `components/ui/switch` can re-export it,
and exposes `data-state="checked|unchecked"` on the root.

## When to use

- Preferences and feature toggles that save on change (record calls, notifications).

## When not to use

- Form answers submitted with a Save button — use Checkbox.
- Switching between views — use segmented Tabs.

## Keyboard

- Space — toggle
- Tab — move focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` | `boolean` |  | Radix compatibility: prefer `isSelected`. |
| `children` | `ReactNode` |  | Visible label rendered to the right of the track. |
| `className` | `string` |  | Classes for the root. Without `children` the root *is* the track. Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `defaultChecked` | `boolean` |  | Radix compatibility: prefer `defaultSelected`. |
| `defaultSelected` | `boolean` |  | Whether the switch is on initially (uncontrolled). |
| `description` | `ReactNode` |  | Help text under the label (only with `children`). |
| `disabled` | `boolean` |  | Radix compatibility: prefer `isDisabled`. |
| `isSelected` | `boolean` |  | Whether the switch is on (controlled). |
| `onChange` | `((isSelected: boolean) => void)` |  | Called with the new on/off state. |
| `onCheckedChange` | `((checked: boolean) => void)` |  | Radix compatibility: prefer `onChange`. |
| `size` | `ControlSize` | `"md"` | Shared sm/md/lg target height; the visual track stays 28×16 or 32×18. |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `inputRef` | `Ref<HTMLInputElement>` |  | A ref for the HTML input element. |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `name` | `string` |  | The name of the input element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefname). |
| `onPress` | `((e: PressEvent) => void)` |  | Handler that is called when the press is released over the target. |
| `render` | `DOMRenderFunction<"div", SwitchFieldRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `validate` | `((value: boolean) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |

## Examples

### States

Compares the available states of Switch. Use it for preferences and feature toggles that save on change (record calls, notifications).

Usage fragment · Supply the application values shown below.

```tsx
<Switch>Off</Switch>
<Switch defaultSelected>On</Switch>
<Switch isDisabled>Disabled</Switch>
```

### Compact rail settings

Shows compact rail settings with Switch. Use it for preferences and feature toggles that save on change (record calls, notifications).

Usage fragment · Supply the application values shown below.

```tsx
<Switch size="sm" isSelected={billable} onChange={setBillable}>Billable</Switch>
```

### Settings row

Label on the left, switch on the right; the switch carries an aria-label.

Usage fragment · Supply the application values shown below.

```tsx
<Switch description="Bots join calls with clients.">Record external calls</Switch>
<Switch aria-label="Record internal calls" isSelected={on} onChange={setOn} />
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-hover` — Hovered primary fill. Derived from the brand so the label keeps AA contrast. (oklch(0.488 0.205 269.41))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--border-strong` — Emphasised separators: hovered cards, split views. (oklch(0.13 0.0044 75 / 26%) / dark oklch(1 0 75 / 24%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [Checkbox](https://kit.revido.co/components/checkbox.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `description`, `children`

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
      "description": "Shared sm/md/lg target height; the visual track stays 28×16 or 32×18.",
      "default": "md"
    },
    "description": {
      "x-kit": "node",
      "description": "Help text under the label (only with `children`)."
    },
    "className": {
      "type": "string",
      "description": "Classes for the root. Without `children` the root *is* the track. Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "children": {
      "x-kit": "node",
      "description": "Visible label rendered to the right of the track."
    },
    "isSelected": {
      "type": "boolean",
      "description": "Whether the switch is on (controlled)."
    },
    "defaultSelected": {
      "type": "boolean",
      "description": "Whether the switch is on initially (uncontrolled)."
    },
    "checked": {
      "type": "boolean",
      "description": "Radix compatibility: prefer `isSelected`."
    },
    "defaultChecked": {
      "type": "boolean",
      "description": "Radix compatibility: prefer `defaultSelected`."
    },
    "disabled": {
      "type": "boolean",
      "description": "Radix compatibility: prefer `isDisabled`."
    },
    "id": {
      "type": "string"
    },
    "name": {
      "type": "string"
    },
    "form": {
      "type": "string"
    },
    "isRequired": {
      "type": "boolean"
    },
    "isDisabled": {
      "type": "boolean"
    },
    "isReadOnly": {
      "type": "boolean"
    },
    "value": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "type": "boolean"
    }
  },
  {
    "name": "onCheckedChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `switch/states#off` — Compares the available states of Switch. Use it for preferences and feature toggles that save on change (record calls, notifications).
- `switch/states#on` — Compares the available states of Switch. Use it for preferences and feature toggles that save on change (record calls, notifications).
- `switch/states#disabled` — Compares the available states of Switch. Use it for preferences and feature toggles that save on change (record calls, notifications).
- `switch/settings-row#record-external-calls` — Label on the left, switch on the right; the switch carries an aria-label.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onCheckedChange` — Event handlers are not settable props; use component events/actions with an app binding.
