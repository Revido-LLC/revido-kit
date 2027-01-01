# Popover

> Floating panel anchored to a trigger for quick edits, pickers and previews.

- Status: **stable**
- Category: Overlays
- Import: `import { Popover, PopoverTrigger } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/popover

Floating, non-blocking panel anchored to a trigger: quick edits, pickers,
small forms, previews. Interactive contents are wrapped in a dialog, so focus
moves in. `preview` uses React Aria's preview mode and keeps trigger focus.

Put it inside a `DialogTrigger` after the trigger button (or pass
`triggerRef` + `isOpen`). Not for lists of actions (use `Menu`, which brings its own popover), hints (use
`Tooltip`) or blocking tasks (use `Dialog`).

## When to use

- Inline editing of one property (assignee, due date, estimate).
- Small forms and previews tied to a control.

## When not to use

- A list of actions — use Menu.
- A text hint — use Tooltip.
- A task that must block the page — use Dialog.

## Keyboard

- Enter / Space on the trigger — open
- Escape — close and return focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` |  | Accessible name for the popover dialog when its content has no heading. |
| `children` | `ReactNode \| ((opts: DialogRenderProps) => ReactNode)` |  | The popover's content. |
| `className` | `string` |  | Classes for the popover surface, which already has its own padding. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `inline` | `boolean` | `false` | Draws the popover open in the page where you write it, for docs, previews and tests. It covers nothing and does not take the focus. Use it without a trigger. `isOpen={false}` hides it, and a close button in it only calls `onOpenChange`. |
| `preview` | `boolean` | `false` | Non-interactive preview: keep trigger focus and let React Aria label the popover itself. |
| `size` | `"auto" \| "compact" \| "lg" \| "md" \| "sm" \| "xl" \| "xs"` | `"auto"` | Width from Kit layout tokens; auto follows content up to the wide limit. |
| `arrowBoundaryOffset` | `number` | `0` | The minimum distance the arrow's edge should be from the edge of the overlay element. |
| `arrowRef` | `RefObject<Element>` |  | A ref for the popover arrow element. |
| `boundaryElement` | `Element` | `document.body` | Element that that serves as the positioning boundary. |
| `containerPadding` | `number` | `12` | The placement padding that should be applied between the element and its surrounding container. |
| `crossOffset` | `number` | `0` | The additional offset applied along the cross axis between the element and its anchor element. |
| `getTargetRect` | `((target: Element) => DOMRect)` | `target.getBoundingClientRect()` | Overrides the target element's bounding rectangle. Useful for positioning relative to a specific point such as the mouse cursor (e.g. context menus) or text selection. |
| `isEntering` | `boolean` |  | Whether the popover is currently performing an entry animation. |
| `isExiting` | `boolean` |  | Whether the popover is currently performing an exit animation. |
| `isKeyboardDismissDisabled` | `boolean` | `false` | Whether pressing the escape key to close the popover should be disabled. Most popovers should not use this option. When set to true, an alternative way to close the popover with a keyboard must be provided. |
| `isNonModal` | `boolean` |  | Whether the popover is non-modal, i.e. elements outside the popover may be interacted with by assistive technologies. Most popovers should not use this option as it may negatively impact the screen reader experience. Only use with components such as combobox, which are designed to handle this situation carefully. |
| `maxHeight` | `number` |  | The maxHeight specified for the overlay element. By default, it will take all space up to the current viewport height. |
| `offset` | `number` | `8` | The additional offset applied along the main axis between the element and its anchor element. |
| `placement` | `Placement` | `'bottom'` | The placement of the element with respect to its anchor element. |
| `render` | `DOMRenderFunction<"div", PopoverRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `scrollRef` | `RefObject<Element>` | `overlayRef` | A ref for the scrollable region within the overlay. |
| `shouldCloseOnInteractOutside` | `((element: Element) => boolean)` |  | When user interacts with the argument element outside of the popover ref, return true if onClose should be called. This gives you a chance to filter out interaction with elements that should not dismiss the popover. By default, onClose will always be called on interaction outside the popover ref. |
| `shouldFlip` | `boolean` | `true` | Whether the element should flip its orientation (e.g. top to bottom or left to right) when there is insufficient room for it to render completely. |
| `shouldSkipAnimation` | `boolean` |  | Whether the popover should appear and disappear without an entry or exit animation. This is used by components such as PreviewTrigger to skip animations when quickly swapping between overlays. |
| `shouldUpdatePosition` | `boolean` | `true` | Whether the overlay should update its position automatically. |
| `trigger` | `string` |  | The name of the component that triggered the popover. This is reflected on the element as the `data-trigger` attribute, and can be used to provide specific styles for the popover depending on which element triggered it. |
| `triggerRef` | `RefObject<Element>` |  | The ref for the element which the popover positions itself with respect to. When used within a trigger component such as DialogTrigger, MenuTrigger, Select, etc., this is set automatically. It is only required when used standalone. |
| `UNSTABLE_portalContainer` | `Element` | `document.body` | **Deprecated:** - Use a parent UNSAFE_PortalProvider to set your portal container instead.. The container element in which the overlay portal will be placed. This may have unknown behavior depending on where it is portalled to. |

## Examples

### Quick edit

Pick a value: it saves and closes. The current value is highlighted.

Usage fragment · Supply the application values shown below.

```tsx
const [points, setPoints] = useState(3);
const [open, setOpen] = useState(false);
<PopoverTrigger isOpen={open} onOpenChange={setOpen}>
  <Button variant="outline" size="sm">Estimate: {points} pts</Button>
  <Popover aria-label="Edit estimate">
    {[1, 2, 3, 5, 8].map((v) => (
      <Button key={v} variant={v === points ? "primary" : "outline"} aria-pressed={v === points}
        onPress={() => { setPoints(v); setOpen(false); }}>{v}</Button>
    ))}
  </Popover>
</PopoverTrigger>
```

### Placements

Shows placements with Popover. Use it for inline editing of one property (assignee, due date, estimate).

Usage fragment · Supply the application values shown below.

```tsx
<Popover placement="top" aria-label="Details">…</Popover>
```

### Payment terms

Tuck a short explanation behind a button when only some people need it.

Usage fragment · Supply the application values shown below.

```tsx
<PopoverTrigger>
  <Button variant="outline">Payment terms</Button>
  <Popover>Invoices are due 30 days after they are sent.</Popover>
</PopoverTrigger>
```

### Open in the page

`inline` draws the popover where you write it, for docs, previews and tests. Nothing opens, and it does not take the focus.

Usage fragment · Supply the application values shown below.

```tsx
<Popover inline size="xs" aria-label="Payment terms">
  Invoices are due 30 days after they are sent.
</Popover>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `z-popover`

## Related

- [Menu](https://kit.revido.co/components/menu.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)
- [Dialog](https://kit.revido.co/components/dialog.md)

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
    "size": {
      "type": "string",
      "enum": [
        "auto",
        "compact",
        "lg",
        "md",
        "sm",
        "xl",
        "xs"
      ],
      "description": "Width from Kit layout tokens; auto follows content up to the wide limit.",
      "default": "auto"
    },
    "children": {
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "x-kit-unsupported": "Function or render prop; needs app code."
        }
      ],
      "description": "The popover's content."
    },
    "preview": {
      "type": "boolean",
      "description": "Non-interactive preview: keep trigger focus and let React Aria label the popover itself.",
      "default": false
    },
    "inline": {
      "type": "boolean",
      "description": "Draws the popover open in the page where you write it, for docs, previews and tests. It covers nothing and does not take\nthe focus. Use it without a trigger. `isOpen={false}` hides it, and a close button in it only calls `onOpenChange`.",
      "default": false
    },
    "className": {
      "type": "string",
      "description": "Classes for the popover surface, which already has its own padding. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "offset": {
      "type": "number",
      "description": "The additional offset applied along the main axis between the element and its\nanchor element.",
      "default": 8
    },
    "placement": {
      "type": "string",
      "enum": [
        "bottom",
        "bottom left",
        "bottom right",
        "bottom start",
        "bottom end",
        "top",
        "top left",
        "top right",
        "top start",
        "top end",
        "left",
        "left top",
        "left bottom",
        "start",
        "start top",
        "start bottom",
        "right",
        "right top",
        "right bottom",
        "end",
        "end top",
        "end bottom"
      ],
      "description": "The placement of the element with respect to its anchor element.",
      "default": "bottom"
    },
    "isOpen": {
      "type": "boolean"
    },
    "defaultOpen": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  }
}
```

### Events

```json
[
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `popover/placements` — Shows placements with Popover. Use it for inline editing of one property (assignee, due date, estimate).
- `popover/payment-terms` — Tuck a short explanation behind a button when only some people need it.
- `popover/open-in-the-page` — `inline` draws the popover where you write it, for docs, previews and tests. Nothing opens, and it does not take the focus.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `children` — Function or render prop; needs app code.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
