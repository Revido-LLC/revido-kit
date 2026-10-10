# Tooltip

> Short hint for an icon-only control, optionally with its keyboard shortcut.

- Status: **stable**
- Category: Overlays
- Import: `import { Tooltip } from "@revido-llc/kit";`
- Live docs: /design/components/tooltip

A short text hint for an icon-only or truncated control, optionally with its
keyboard shortcut. Opens after 500ms of hover or on keyboard focus.

Wrap a single focusable trigger (Kit `Button`). Not for essential information
or interactive content — tooltips are invisible on touch; use a `Popover`.

## When to use

- Naming icon-only buttons.
- Teaching a keyboard shortcut next to the control.

## When not to use

- Essential information or anything interactive — tooltips don't exist on touch; use Popover.
- Long explanations — use helper text.

## Keyboard

- Focus the trigger — open immediately
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The trigger: a Kit `Button` (or any focusable React Aria element). |
| `content` (required) | `ReactNode` |  | Short label shown in the tooltip. |
| `className` | `string` |  |  |
| `closeDelay` | `number` | `0` | Delay before closing, ms. Default 0. |
| `defaultOpen` | `boolean` |  |  |
| `delay` | `number` | `500` | Hover delay before opening, ms. Default 500 (keyboard focus opens immediately). |
| `isDisabled` | `boolean` |  |  |
| `isOpen` | `boolean` |  |  |
| `onOpenChange` | `((isOpen: boolean) => void)` |  |  |
| `placement` | `Placement` | `"top"` | Default `top`. |
| `shortcut` | `string \| string[]` |  | Keyboard shortcut rendered as keys after the label, e.g. `["⌘", "K"]` or `"E"`. |

## Examples

### Icon buttons

Opens after 500ms of hover, instantly on keyboard focus.

```tsx
<Tooltip content="Search" shortcut={["⌘", "K"]}>
  <Button variant="ghost" size="icon" aria-label="Search"><Search /></Button>
</Tooltip>
```

## Tokens

- `--foreground` — Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--background` — Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `radius-sm`
- `z-popover`

## Related

- [Kbd](/design/components/kbd.md)
- [Button](/design/components/button.md)
- [Popover](/design/components/popover.md)
