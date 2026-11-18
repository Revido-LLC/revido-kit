# CheckboxIndicator

> Check / dash glyph for a checkbox box — used by DataTable selection slots.

- Status: **stable**
- Category: Forms
- Import: `import { CheckboxIndicator } from "@revido-llc/kit";`
- Live docs: /design/components/checkbox-indicator

Check / dash glyph for a checkbox box — used by DataTable selection slots.

## When to use

- Use CheckboxIndicator in Checkbox.

## When not to use

- Use Checkbox for the full pattern.

## Keyboard

- Space — toggle
- Tab — move focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `isIndeterminate` (required) | `boolean` |  | Whether the checkbox is indeterminate. |
| `isSelected` (required) | `boolean` |  | Whether the checkbox is selected. |

## Examples

### Static anatomy

Shows CheckboxIndicator in the Checkbox pattern. Use it when composing that part of Checkbox.

```tsx
<CheckboxIndicator isSelected isIndeterminate={false} />
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--border-strong` — Emphasised borders: hovered inputs, split views. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 14%))
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `radius-sm`

## Related

- [Switch](/design/components/switch.md)
- [RadioGroup](/design/components/radio-group.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "isSelected": {
      "type": "boolean"
    },
    "isIndeterminate": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "required": [
    "isSelected",
    "isIndeterminate"
  ]
}
```

## Candidates

- `checkbox-indicator/static-anatomy` — A literal starting point; bind selection and validation in the consuming app.
