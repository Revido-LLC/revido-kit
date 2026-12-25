# LauncherButton

> Floating pill that opens an assistant or composer: leading mark, prompt with a hint line, and its shortcut.

- Status: **stable**
- Category: Actions
- Import: `import { LauncherButton } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/launcher-button

A floating pill that opens an assistant or composer: leading mark, a prompt with an
optional hint line, and its shortcut. It sits on the popover tier so it reads above page
content. Height comes from its content (28px mark + even 6px inset = the large control
height), so never set one. For a plain action use Button; for search use CommandTrigger.

## When to use

- A persistent entry point to an assistant or composer floating over page content.

## When not to use

- A plain action — use Button.
- Searching the app — use CommandTrigger.

## Keyboard

- Tab — focus the launcher
- Enter / Space — open it
- The shortcut opens it from anywhere (wire it with useShortcut)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `string` |  | The prompt, e.g. "Ask Rev anything…". Also the accessible name unless `aria-label` is given. |
| `className` | `string` |  | Placement only (width, position); the launcher owns its padding, height and surface. Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `description` | `string` |  | One quiet line under the title naming what it covers, e.g. "Projects · clients · meetings · docs". |
| `leading` | `ReactNode` |  | A 28px round mark at the start (an avatar or brand mark); the launcher insets it 6px on every side. |
| `shortcut` | `string` |  | Keyboard shortcut that opens the same thing, e.g. `"mod+j"` (platform-aware keycaps; hidden on touch). |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `form` | `string` |  | The `<form>` element to associate the button with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button#form). |
| `isDisabled` | `boolean` |  | Whether the button is disabled. |
| `isPending` | `boolean` |  | Whether the button is in a pending state. This disables press and hover events while retaining focusability, and announces the pending state to screen readers. |
| `name` | `string` |  | Submitted as a pair with the button's value as part of the form data. |
| `onPress` | `((e: PressEvent) => void)` |  | Handler that is called when the press is released over the target. |
| `render` | `DOMRenderFunction<"button", ButtonRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `type` | `"button" \| "submit" \| "reset"` | `'button'` | The behavior of the button when used in an HTML form. |
| `value` | `string` |  | The value associated with the button's name when it's submitted with the form data. |

## Examples

### Assistant launcher

Mark, prompt, hint line and shortcut, evenly inset. Use it as the floating entry point to an assistant.

Usage fragment · Supply the application values shown below.

```tsx
<LauncherButton
  leading={<RevMarkCircle />}
  title="Ask Rev anything…"
  description="Projects · clients · meetings · docs"
  shortcut="mod+j"
  onPress={openRev}
/>
```

### Title only

Without a hint line or mark the launcher keeps its height and insets the text from the start.

Usage fragment · Supply the application values shown below.

```tsx
<LauncherButton title="Write a reply…" shortcut="mod+enter" onPress={openComposer} />
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))

## Related

- [Button](https://kit.revido.co/components/button.md)
- [CommandTrigger](https://kit.revido.co/components/command-trigger.md)
- [KbdGroup](https://kit.revido.co/components/kbd-group.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `leading`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "leading": {
      "x-kit": "node",
      "description": "A 28px round mark at the start (an avatar or brand mark); the launcher insets it 6px on every side."
    },
    "title": {
      "type": "string",
      "description": "The prompt, e.g. \"Ask Rev anything…\". Also the accessible name unless `aria-label` is given."
    },
    "description": {
      "type": "string",
      "description": "One quiet line under the title naming what it covers, e.g. \"Projects · clients · meetings · docs\"."
    },
    "shortcut": {
      "type": "string",
      "description": "Keyboard shortcut that opens the same thing, e.g. `\"mod+j\"` (platform-aware keycaps; hidden on touch)."
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position); the launcher owns its padding, height and surface. Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "isDisabled": {
      "type": "boolean"
    },
    "type": {
      "type": "string",
      "enum": [
        "button",
        "submit",
        "reset"
      ],
      "default": "button"
    },
    "form": {
      "type": "string"
    },
    "name": {
      "type": "string"
    },
    "value": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "title"
  ]
}
```

## Candidates

- `launcher-button/title-only` — Without a hint line or mark the launcher keeps its height and insets the text from the start.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
