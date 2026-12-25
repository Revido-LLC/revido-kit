# RadioGroupItem

> Radix-compatible name for `Radio` (the ERP's `RadioGroupItem value id />`
paired with a sibling `<label htmlFor>`).

- Status: **stable**
- Category: Forms
- Import: `import { RadioGroupItem } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/radio-group-item

Radix-compatible name for `Radio` (the ERP's `RadioGroupItem value id />`
paired with a sibling `<label htmlFor>`). Prefer `<Radio value>Label</Radio>`.

## When to use

- Use RadioGroupItem in RadioGroup.

## When not to use

- Use RadioGroup for the full pattern.

## Keyboard

- Arrow keys — move and select
- Tab — into / out of the group

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  | Visible label rendered to the right of the circle. |
| `className` | `string` |  | Classes for the root. Without `children` the root *is* the circle. Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `description` | `ReactNode` |  | Help text under the label (only with `children`). |
| `disabled` | `boolean` |  | Radix compatibility: prefer `isDisabled`. |
| `value` (required) | `string` |  | The value of the radio button, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio#Value). |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `inputRef` | `Ref<HTMLInputElement>` |  | A ref for the HTML input element. |
| `isDisabled` | `boolean` |  | Whether the radio button is disabled or not. Shows that a selection exists, but is not available in that circumstance. |
| `onPress` | `((e: PressEvent) => void)` |  | Handler that is called when the press is released over the target. |
| `render` | `DOMRenderFunction<"div", RadioFieldRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |

See [RadioGroup](https://kit.revido.co/components/radio-group.md) for the complete composition.

## Examples

### Card options (RadioGroupItem)

Shows RadioGroupItem in the RadioGroup pattern. Use it when composing that part of RadioGroup.

Usage fragment · Supply the application values shown below.

```tsx
<RadioGroup value={dest} onValueChange={setDest}>
  <RadioGroupItem value="create" id="dest-create" />
  <label htmlFor="dest-create">Create new project</label>
</RadioGroup>
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--border-strong` — Emphasised separators: hovered cards, split views. (oklch(0.13 0.0044 75 / 26%) / dark oklch(1 0 75 / 24%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [Select](https://kit.revido.co/components/select.md)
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
    "description": {
      "x-kit": "node",
      "description": "Help text under the label (only with `children`)."
    },
    "className": {
      "type": "string",
      "description": "Classes for the root. Without `children` the root *is* the circle. Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "children": {
      "x-kit": "node",
      "description": "Visible label rendered to the right of the circle."
    },
    "disabled": {
      "type": "boolean",
      "description": "Radix compatibility: prefer `isDisabled`."
    },
    "id": {
      "type": "string"
    },
    "value": {
      "type": "string"
    },
    "isDisabled": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "value"
  ]
}
```

## Candidates

- `radio-group-item/project-visibility` — Preselect the safest choice so people can move on without having to decide.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
