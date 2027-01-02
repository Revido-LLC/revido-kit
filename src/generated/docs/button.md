# Button

> Action or styled navigation: bind onPress for actions, href for navigation, loading while a save blocks the screen, and pending for an action the person just started from the keyboard. Primary, quieter and soft-tint danger intents; corners follow the theme's radius.button, a pill in the Revido theme. On coarse pointers (@media (pointer: coarse)) every size, icon sizes included, gets an invisible hit area of at least 44×44px centred on the button, with no visual or layout change; buttons placed closer than 44px apart (dense toolbars) have overlapping hit areas, the later one in DOM order winning.

- Status: **stable**
- Category: Actions
- Import: `import { Button, HoldToConfirmButton } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/button

The action primitive: 32px by default, cobalt `primary`, soft-tint `danger`,
with corners from the theme's `radius.button` (8px unless the theme changes it). A default-tone Icon follows the label color.

One line high by default. `height="content"` is for a button that holds more: a title over a detail, or a name that
wraps. For a row in a list use `ListRowButton`.

Toggle: pass `aria-pressed` (true/false) for an on/off button such as a panel
toggle; the pressed state is styled and announced. Don't pair it with
`aria-expanded` on the same button.

Touch targets: on coarse pointers (`@media (pointer: coarse)`) every size, icon sizes included, gets an
invisible hit area of at least 44×44px, centred on the button, through an `::after` pseudo-element. The visible
size and layout never change. Dense toolbars that place buttons closer than 44px apart get overlapping hit areas
(the later button in DOM order wins the overlap). The button is its own positioning context (`relative`); a
caller's `absolute`/`fixed`/`sticky` replaces it, but `static` would detach the hit area.

Disabled with a reason: `disabled` plus `disabledReason` keeps the button focusable so keyboard and
touch users can learn why an action is unavailable, instead of a dead native `disabled` button.
It then renders two sibling nodes, the button and a visually hidden reason `<span>`, not one element:
wrap it (for example in a `<span className="inline-flex">`) where a parent styles or counts its direct
children (`:last-child`, `divide-*`, sibling spacing selectors) or expects a single child element.

Navigation: `href` goes through the Kit router (client-side in Next). Add `reloadDocument` when the target
must be a real page load, such as an API route that redirects to another site, a download or a sign-out.

Renders a native `<button>` driven by React Aria's `useButton`, with DOM
props merged in. That keeps it usable both inside React Aria triggers
(MenuTrigger, DialogTrigger) and as the `asChild` child of a Radix trigger.

## When to use

- The main action of a view or dialog (one primary per area).
- Secondary actions next to a primary one (secondary, outline or ghost).
- The same main action repeated on every row or card, beside one filled primary (primary-outline).
- Navigation that should look like an action — pass `href`.
- A target that must be a real page load (an API route that sets a cookie and redirects, a download, a sign-out) — pass `href` with `reloadDocument`.

## When not to use

- Inline navigation in text — use a link.
- Toggling a setting — use Switch or SegmentedControl. (A panel/surface open-close toggle is the exception: `aria-pressed`.)
- Destructive actions without confirmation — pair danger with a confirm dialog.

## Keyboard

- Enter / Space — activate (or toggle, with aria-pressed)
- Tab — move focus (soft cobalt halo)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `asChild` | `boolean` | `false` | Render the single child (e.g. a Next `<Link>`) with button styles instead of a `<button>`. |
| `disabledReason` | `string` |  | With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this reason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a non-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`. |
| `height` | `"fixed" \| "content"` | `"fixed"` | `content` lets the button grow with what it holds: a title over a detail, or a name that wraps. The text starts at the start, in normal weight, and one line is as high as the size. `fixed` (default) is one line and cuts off the rest. |
| `href` | `string` |  | Navigate on press through the Kit router (client-side in Next via NextKitProvider). |
| `loading` | `boolean` | `false` | Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard. |
| `onPress` | `(() => void)` |  | React Aria press handler (mouse, touch, keyboard, screen reader). `onClick` works too, keyboard included. |
| `onPressEnd` | `((event: PressEvent) => void)` |  | React Aria press end (release, pointer leaving the button, or key up). |
| `onPressStart` | `((event: PressEvent) => void)` |  | React Aria press start (pointer down, or Space/Enter down). Used by `HoldToConfirmButton`. |
| `pending` | `boolean` | `false` | An action is in flight. Sets `aria-busy="true"` and `aria-disabled="true"`, shows a spinner before the label, and ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed. Replace the label while it is set (for example "Checking outcome…"); the spinner is decorative and adds no name. With an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it; no effect with `asChild`. |
| `reloadDocument` | `boolean` | `false` | With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the page unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download or a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating, unfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a button. It brings `target`, `rel` and `download`, which apply only here: `target="_blank"` also adds `rel="noopener noreferrer"` (merged with your `rel`) and a screen-reader note that it opens in a new tab; `download` (true, or a file name) downloads the target. |
| `shape` | `"button" \| "pill" \| "control"` | `"button"` | `button` (default) follows the theme's `radius.button`, `control` matches form fields, `pill` is always round. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon" \| "icon-lg"` | `"md"` | Button height: a compact size in dense toolbars, an icon size for icon-only buttons. |
| `variant` | `"primary" \| "secondary" \| "outline" \| "primary-outline" \| "ghost" \| "quiet" \| "danger" \| "link"` | `"primary"` | Action priority: primary for the main action, secondary or ghost for quieter ones, danger for destructive ones. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Variants

Compare all eight variants across the four text-button sizes.

Usage fragment · Supply the application values shown below.

```tsx
<Button size="xs">Save</Button>
<Button size="sm">Save</Button>
<Button>Save</Button>
<Button size="lg">Save</Button>
<Button variant="secondary">Cancel</Button>
<Button variant="outline">Export</Button>
<Button variant="primary-outline">Assign</Button>
<Button variant="ghost">More</Button>
<Button variant="quiet">Edit</Button>
<Button variant="danger">Delete</Button>
<Button variant="link">Learn more</Button>
```

### Text over more lines

`height="content"` lets a button grow with its text, for a whole block that is one button. Without it a button is one line high, so a second line would be cut off.

Usage fragment · Supply the application values shown below.

```tsx
<Button variant="outline" height="content">
  <span className="flex min-w-0 flex-col gap-0.5">
    <span className="font-medium">Use this address</span>
    <span className="text-xs text-foreground-secondary">Keizersgracht 12, 1015 CN Amsterdam</span>
  </span>
</Button>
```

### Sizes

Use MD by default and SM for toolbars and dense tables.

Usage fragment · Supply the application values shown below.

```tsx
<Button size="sm">Filter</Button>
<Button>Save</Button>
<Button size="lg">Create project</Button>
```

### Leading icon

Icon before the label for creation and file actions; 16px, stroke follows the text colour.

Usage fragment · Supply the application values shown below.

```tsx
<Button><Plus /> New task</Button>
<Button variant="secondary"><ListFilter /> Filter</Button>
<Button variant="danger"><Trash2 /> Delete</Button>
```

### Trailing icon

After the label for menus (chevron), next steps (arrow) and external destinations.

Usage fragment · Supply the application values shown below.

```tsx
<Button variant="secondary">Status <ChevronDown /></Button>
<Button>Continue <ArrowRight /></Button>
```

### Icon only

Square sizes matching each text size (24, 28, 32, and 40 px). Always pass aria-label and add a Tooltip.

Usage fragment · Supply the application values shown below.

```tsx
<Button variant="ghost" size="icon" aria-label="More actions"><MoreHorizontal /></Button>
<Button variant="outline" size="icon-sm" aria-label="Add"><Plus /></Button>
```

### Hold to confirm

HoldToConfirmButton fires onConfirm only after the press is held (mouse, touch, or Space/Enter); a fill shows progress and releasing early cancels. This demo counts each confirmation, shows the tally, and resets it. AlertDialog uses it for confirmMode="hold".

Usage fragment · Supply the application values shown below.

```tsx
const [confirmed, setConfirmed] = useState(0);
<HoldToConfirmButton variant="danger" onConfirm={() => setConfirmed((count) => count + 1)}>
  <Trash2 /> Hold to delete
</HoldToConfirmButton>
<span role="status">{confirmed} confirmed</span>
<Button variant="ghost" size="sm" disabled={confirmed === 0} onPress={() => setConfirmed(0)}>Reset</Button>
```

### Toggle (pressed)

`aria-pressed` turns a Button into an on/off toggle: the pressed tint is built in. Use it for opening and closing a panel or surface from a fixed control (for example the assistant button in an app header).

Usage fragment · Supply the application values shown below.

```tsx
const [open, setOpen] = useState(false);
<Button variant="ghost" aria-pressed={open} onPress={() => setOpen(!open)}>
  <Sparkles /> Assistant
</Button>
```

### States

Compares the available states of Button. Use it for the main action of a view or dialog (one primary per area).

Usage fragment · Supply the application values shown below.

```tsx
<Button loading>Saving</Button>
<Button disabled>Disabled</Button>
<Button href="/projects">Open projects</Button>
```

### Full page navigation

`reloadDocument` with `href` renders a plain `<a href>` that the Kit router never intercepts, so the browser makes the request: use it for an API route that sets a cookie and redirects to another site, a file download or a sign-out. Variants and sizes are unchanged; `loading` or `disabled` leave it without an href and out of the tab order. `target="_blank"` adds `rel="noopener noreferrer"` and a screen-reader note.

Usage fragment · Supply the application values shown below.

```tsx
<Button href="/api/tally/connect" reloadDocument>Connect Tally</Button>
<Button variant="outline" href="/exports/invoices.csv" reloadDocument download>Download CSV</Button>
<Button variant="outline" href="https://login.tally.example" reloadDocument target="_blank">Open Tally <ArrowUpRight /></Button>
```

### Link button in a tooltip

An icon-only link needs a name and a hint. Wrap any Button form in a `Tooltip`: `href`, `href` with `reloadDocument`, `asChild` around an `<a>`, or a plain `onPress` button. The tooltip's hover, focus and keyboard handlers, `tabIndex` and ref reach the rendered anchor, so it opens on hover and keyboard focus like any other trigger.

Usage fragment · Supply the application values shown below.

```tsx
<Tooltip content="Open PDF">
  <Button variant="quiet" size="icon-xs" href={pdfUrl} reloadDocument target="_blank" aria-label="Open PDF"><ArrowUpRight /></Button>
</Tooltip>
```

### Disabled with a reason

`disabled` with `disabledReason` keeps the button focusable (aria-disabled), ignores presses and explains why in a tooltip on hover and focus, so keyboard and screen reader users learn the reason. Without a reason it stays a native disabled button.

Usage fragment · Supply the application values shown below.

```tsx
<Button disabled disabledReason="You can send another reminder in 5 hours.">
  Send reminder
</Button>
```

### Pending without disabling

`pending` marks an in-flight action while keeping the button focusable: `aria-busy` and `aria-disabled` are set, `disabled` is not, and click, Enter and Space are ignored. Focus stays on the button the person pressed, so a keyboard user does not lose their place. Replace the label while it is set. Use `loading` instead when the whole screen is blocked.

Usage fragment · Supply the application values shown below.

```tsx
<Button pending={checking} onPress={check}>
  {checking ? "Checking outcome…" : "Check outcome"}
</Button>
```

### Hold to delete

Use HoldToConfirmButton when a single stray click could remove someone's work.

Usage fragment · Supply the application values shown below.

```tsx
<HoldToConfirmButton variant="danger">Delete project</HoldToConfirmButton>
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-hover` — Hovered primary fill. Derived from the brand so the label keeps AA contrast. (oklch(0.488 0.205 269.41))
- `--secondary` — Role: neutral control fill tier, visible on popovers and dialogs. Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.68 0.15 27 / 12%) / dark oklch(0.65 0.15 27 / 18%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-button` — Buttons, icon buttons, segmented tabs and button toolbars. As round as fields unless the theme sets radius.button; 9999 is a full pill. (0.5rem)
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Link](https://kit.revido.co/components/link.md)
- [Menu](https://kit.revido.co/components/menu.md)
- [Dialog](https://kit.revido.co/components/dialog.md)
- [AlertDialog](https://kit.revido.co/components/alert-dialog.md)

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
    "variant": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "primary",
            "secondary",
            "outline",
            "primary-outline",
            "ghost",
            "quiet",
            "danger",
            "link"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Action priority: primary for the main action, secondary or ghost for quieter ones, danger for destructive ones.",
      "default": "primary"
    },
    "size": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "xs",
            "sm",
            "md",
            "lg",
            "icon-xs",
            "icon-sm",
            "icon",
            "icon-lg"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Button height: a compact size in dense toolbars, an icon size for icon-only buttons.",
      "default": "md"
    },
    "shape": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "button",
            "pill",
            "control"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "`button` (default) follows the theme's `radius.button`, `control` matches form fields, `pill` is always round.",
      "default": "button"
    },
    "height": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "fixed",
            "content"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "`content` lets the button grow with what it holds: a title over a detail, or a name that wraps. The text starts at\nthe start, in normal weight, and one line is as high as the size. `fixed` (default) is one line and cuts off the rest.",
      "default": "fixed"
    },
    "asChild": {
      "type": "boolean",
      "description": "Render the single child (e.g. a Next `<Link>`) with button styles instead of a `<button>`.",
      "default": false
    },
    "href": {
      "type": "string",
      "description": "Navigate on press through the Kit router (client-side in Next via NextKitProvider)."
    },
    "reloadDocument": {
      "type": "boolean",
      "description": "With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the\npage unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download\nor a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating,\nunfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a\nbutton.\n\nIt brings `target`, `rel` and `download`, which apply only here: `target=\"_blank\"` also adds\n`rel=\"noopener noreferrer\"` (merged with your `rel`) and a screen-reader note that it opens in a new tab;\n`download` (true, or a file name) downloads the target.",
      "default": false
    },
    "loading": {
      "type": "boolean",
      "description": "Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard.",
      "default": false
    },
    "pending": {
      "type": "boolean",
      "description": "An action is in flight. Sets `aria-busy=\"true\"` and `aria-disabled=\"true\"`, shows a spinner before the label,\nand ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed.\nReplace the label while it is set (for example \"Checking outcome…\"); the spinner is decorative and adds no name.\nWith an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it;\nno effect with `asChild`.",
      "default": false
    },
    "disabledReason": {
      "type": "string",
      "description": "With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this\nreason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a\nnon-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`."
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "target": {
      "type": "string"
    },
    "disabled": {
      "type": "boolean"
    },
    "form": {
      "type": "string"
    },
    "name": {
      "type": "string"
    },
    "type": {
      "type": "string",
      "enum": [
        "submit",
        "reset",
        "button"
      ]
    },
    "value": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        {
          "type": "number"
        }
      ]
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
    "name": "onPress",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onPressStart",
    "payload": {
      "x-kit-unsupported": "PressEvent contains browser objects; bind the event in the app."
    }
  },
  {
    "name": "onPressEnd",
    "payload": {
      "x-kit-unsupported": "PressEvent contains browser objects; bind the event in the app."
    }
  }
]
```

## Candidates

- `button/variants#xs` — Compare all eight variants across the four text-button sizes.
- `button/variants#sm` — Compare all eight variants across the four text-button sizes.
- `button/variants#primary` — Compare all eight variants across the four text-button sizes.
- `button/variants#lg` — Compare all eight variants across the four text-button sizes.
- `button/variants#secondary` — Compare all eight variants across the four text-button sizes.
- `button/variants#outline` — Compare all eight variants across the four text-button sizes.
- `button/variants#primary-outline` — Compare all eight variants across the four text-button sizes.
- `button/variants#ghost` — Compare all eight variants across the four text-button sizes.
- `button/variants#quiet` — Compare all eight variants across the four text-button sizes.
- `button/variants#danger` — Compare all eight variants across the four text-button sizes.
- `button/variants#link` — Compare all eight variants across the four text-button sizes.
- `button/sizes#sm` — Use MD by default and SM for toolbars and dense tables.
- `button/sizes#primary` — Use MD by default and SM for toolbars and dense tables.
- `button/sizes#lg` — Use MD by default and SM for toolbars and dense tables.
- `button/states#primary` — Compares the available states of Button. Use it for the main action of a view or dialog (one primary per area).
- `button/states#primary-2` — Compares the available states of Button. Use it for the main action of a view or dialog (one primary per area).
- `button/states#primary-3` — Compares the available states of Button. Use it for the main action of a view or dialog (one primary per area).
- `button/full-page-navigation#primary` — `reloadDocument` with `href` renders a plain `<a href>` that the Kit router never intercepts, so the browser makes the request: use it for an API route that sets a cookie and redirects to another site, a file download or a sign-out. Variants and sizes are unchanged; `loading` or `disabled` leave it without an href and out of the tab order. `target="_blank"` adds `rel="noopener noreferrer"` and a screen-reader note.
- `button/disabled-with-a-reason` — `disabled` with `disabledReason` keeps the button focusable (aria-disabled), ignores presses and explains why in a tooltip on hover and focus, so keyboard and screen reader users learn the reason. Without a reason it stays a native disabled button.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handler; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handler; use component events/actions with an app binding.
