# ColorPicker

> A color swatch opening an accessible area, hue slider, hex field and optional preset colors, or the same controls in the page.

- Status: **beta**
- Category: Forms
- Import: `import { ColorPicker } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/color-picker

Swatch control opening a saturation/brightness area, hue slider, hex field
and optional presets. Use for choosing an arbitrary color in a theme or
appearance editor; use Select for named categories and Badge for status.

Enter / Space opens, arrow keys adjust color channels, and Escape closes.
`inline` shows the same controls in the page, for a panel that is about the color.

The controlled API accepts and emits hex strings; React Aria supplies the
color descriptions and keyboard behavior for each channel.

## When to use

- Choosing a brand color in a theme builder.
- Editing an arbitrary color with visual and exact hex controls.

## When not to use

- Named categories — use Select.
- Displaying a status — use Badge or StatusIcon.

## Keyboard

- Enter / Space — open the picker
- Tab — move between channels, hex and presets
- Arrow keys — adjust color channels or move between presets
- Enter / blur — commit the hex field
- Escape — close and return focus to the swatch

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  | Accessible name for the swatch trigger and its popover, or for the group of controls with `inline`. |
| `onChange` (required) | `(hex: string) => void` |  | Called with an uppercase six-digit hex string when a color is picked. |
| `value` (required) | `string` |  | Current color as a hex string. |
| `className` | `string` |  | Classes for the swatch trigger, or for the group of controls with `inline`. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `inline` | `boolean` | `false` | Shows the controls in the page itself, without a button and a popover, such as in a settings panel, as wide as its place. `size`, `variant`, `onOpenChange` and `ref` are about the button and do nothing then. |
| `isDisabled` | `boolean` |  | Disables the swatch trigger, or the controls with `inline`. |
| `onOpenChange` | `((isOpen: boolean) => void)` |  | Called when the popover opens or closes, for example to return focus to the content being edited. |
| `presets` | `string[]` |  | Optional hex colors offered as quick picks under the other controls. |
| `size` | `ControlSize` | `"md"` | Control size for the color picker; choose a compact size in dense layouts or a larger size for touch targets. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for the color picker; choose the variant that matches its context and emphasis. |

## Examples

### Custom color

Pick visually or enter an exact hex value; the controlled value is always a hex string.

Usage fragment · Supply the application values shown below.

```tsx
<ColorPicker aria-label="Brand color" value={color} onChange={setColor} />
```

### With presets

Keep a short palette available alongside arbitrary color selection.

Usage fragment · Supply the application values shown below.

```tsx
<ColorPicker aria-label="Brand color" value={color} onChange={setColor} presets={brandColors} />
```

### In the page

`inline` shows the controls without a button and a popover, for a settings panel that is about the color.

Usage fragment · Supply the application values shown below.

```tsx
<ColorPicker inline aria-label="Accent color" value={color} onChange={setColor} presets={brandColors} />
```

### Client brand color

Save the value from onChange; the swatch and the hex field both follow it.

Usage fragment · Supply the application values shown below.

```tsx
<ColorPicker aria-label="Client brand color" value="hsl(210, 50%, 50%)" onChange={setColor} />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Popover](https://kit.revido.co/components/popover.md)
- [TextField](https://kit.revido.co/components/text-field.md)
- [Select](https://kit.revido.co/components/select.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "value": {
      "type": "string",
      "description": "Current color as a hex string."
    },
    "presets": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Optional hex colors offered as quick picks under the other controls."
    },
    "inline": {
      "type": "boolean",
      "description": "Shows the controls in the page itself, without a button and a popover, such as in a settings panel, as wide as its place. `size`,\n`variant`, `onOpenChange` and `ref` are about the button and do nothing then.",
      "default": false
    },
    "className": {
      "type": "string",
      "description": "Classes for the swatch trigger, or for the group of controls with `inline`. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disables the swatch trigger, or the controls with `inline`."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "Control size for the color picker; choose a compact size in dense layouts or a larger size for touch targets.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the color picker; choose the variant that matches its context and emphasis.",
      "default": "default"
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
    "value",
    "aria-label"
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
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `color-picker/client-brand-color` — Save the value from onChange; the swatch and the hex field both follow it.

## Unsupported props

- `onChange` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.
