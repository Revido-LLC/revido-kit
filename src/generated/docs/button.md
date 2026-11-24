# Button

> Action or styled navigation: bind onPress for actions, href for navigation, loading while a save blocks the screen, and pending for an action the person just started from the keyboard. Pill-shaped with primary or soft-tint danger intent. On coarse pointers (@media (pointer: coarse)) every size, icon sizes included, gets an invisible hit area of at least 44×44px centred on the button, with no visual or layout change; buttons placed closer than 44px apart (dense toolbars) have overlapping hit areas, the later one in DOM order winning.

- Status: **stable**
- Category: Actions
- Import: `import { Button, HoldToConfirmButton } from "@revido/kit";`
- Live docs: /design/components/button

The action primitive: pill-shaped, 32px by default, cobalt `primary`,
soft-tint `danger`. A default-tone Icon follows the label color.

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
| `download` | `boolean \| string` |  | Download the target as a file; a string suggests the file name. Only for a `reloadDocument` link. |
| `href` | `string` |  | Navigate on press through the Kit router (client-side in Next via NextKitProvider). |
| `loading` | `boolean` | `false` | Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard. |
| `onPress` | `(() => void)` |  | React Aria press handler (mouse, touch, keyboard, screen reader). `onClick` works too, keyboard included. |
| `onPressEnd` | `((event: PressEvent) => void)` |  | React Aria press end (release, pointer leaving the button, or key up). |
| `onPressStart` | `((event: PressEvent) => void)` |  | React Aria press start (pointer down, or Space/Enter down). Used by `HoldToConfirmButton`. |
| `pending` | `boolean` | `false` | An action is in flight. Sets `aria-busy="true"` and `aria-disabled="true"`, shows a spinner before the label, and ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed. Replace the label while it is set (for example "Checking outcome…"); the spinner is decorative and adds no name. With an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it; no effect with `asChild`. |
| `rel` | `string` |  | Link relationship tokens for a `reloadDocument` link, merged with the `noopener noreferrer` that `target="_blank"` requires. Ignored without `reloadDocument`. |
| `reloadDocument` | `boolean` | `false` | With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the page unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download or a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating, unfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a button. |
| `shape` | `"pill" \| "control"` | `"pill"` | Pill by default. Use control to align shape with form and toolbar controls. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon" \| "icon-lg"` | `"md"` | Button height and icon treatment; choose a compact size for dense toolbars and an icon size for icon-only controls. |
| `target` | `HTMLAttributeAnchorTarget` |  | Where a `reloadDocument` link opens. `_blank` also adds `rel="noopener noreferrer"` and a screen-reader note that it opens in a new tab. Ignored without `reloadDocument`. |
| `variant` | `"primary" \| "secondary" \| "outline" \| "ghost" \| "quiet" \| "danger" \| "link"` | `"primary"` | Visual action priority; choose primary for the main action, secondary or ghost for quieter actions, and danger for destructive actions. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Variants

Compare all seven variants across the four text-button sizes.

Usage fragment · Supply the application values shown below.

```tsx
<Button size="xs">Save</Button>
<Button size="sm">Save</Button>
<Button>Save</Button>
<Button size="lg">Save</Button>
<Button variant="secondary">Cancel</Button>
<Button variant="outline">Export</Button>
<Button variant="ghost">More</Button>
<Button variant="quiet">Edit</Button>
<Button variant="danger">Delete</Button>
<Button variant="link">Learn more</Button>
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

HoldToConfirmButton fires onConfirm only after the press is held (mouse, touch, or Space/Enter); a fill shows progress and releasing early cancels. AlertDialog uses it for confirmMode="hold".

Usage fragment · Supply the application values shown below.

```tsx
<HoldToConfirmButton variant="danger" onConfirm={deleteProject}>
  <Trash2 /> Hold to delete
</HoldToConfirmButton>
<HoldToConfirmButton holdDurationMs={2000} onConfirm={publish}>Hold to publish (2s)</HoldToConfirmButton>
```

### Toggle (pressed)

`aria-pressed` turns a Button into an on/off toggle: the pressed tint is built in. Use it for opening and closing a panel or surface from a fixed control (e.g. the ERP header's Rev button).

Usage fragment · Supply the application values shown below.

```tsx
const [open, setOpen] = useState(false);
<Button variant="ghost" aria-pressed={open} onPress={() => setOpen(!open)}>
  <Sparkles /> Rev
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
<Button href="/api/xero/connect" reloadDocument>Connect Xero</Button>
<Button variant="outline" href="/exports/invoices.csv" reloadDocument download>Download CSV</Button>
<Button variant="outline" href="https://login.xero.com" reloadDocument target="_blank">Open Xero <ArrowUpRight /></Button>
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

### Literal anatomy

Static component anatomy; bind events in the consuming app.

Usage fragment · Supply the application values shown below.

```tsx
<HoldToConfirmButton variant="danger">Delete draft</HoldToConfirmButton>
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-hover` — Hovered primary fill. (oklch(0.48 0.2065 269.41) / dark oklch(0.68 0.168 269.41))
- `--secondary` — Role: neutral control fill tier, visible on popovers and dialogs. Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.6 0.15 27 / 10%) / dark oklch(0.65 0.15 27 / 18%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Link](/design/components/link.md)
- [Menu](/design/components/menu.md)
- [Dialog](/design/components/dialog.md)
- [AlertDialog](/design/components/alert-dialog.md)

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
      "description": "Visual action priority; choose primary for the main action, secondary or ghost for quieter actions, and danger for destructive actions.",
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
      "description": "Button height and icon treatment; choose a compact size for dense toolbars and an icon size for icon-only controls.",
      "default": "md"
    },
    "shape": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "pill",
            "control"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Pill by default. Use control to align shape with form and toolbar controls.",
      "default": "pill"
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
      "description": "With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the\npage unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download\nor a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating,\nunfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a\nbutton.",
      "default": false
    },
    "target": {
      "type": "string",
      "description": "Where a `reloadDocument` link opens. `_blank` also adds `rel=\"noopener noreferrer\"` and a screen-reader note that it opens in a new tab. Ignored without `reloadDocument`."
    },
    "rel": {
      "type": "string",
      "description": "Link relationship tokens for a `reloadDocument` link, merged with the `noopener noreferrer` that `target=\"_blank\"` requires. Ignored without `reloadDocument`."
    },
    "download": {
      "anyOf": [
        {
          "type": "boolean",
          "const": false
        },
        {
          "type": "boolean",
          "const": true
        },
        {
          "type": "string"
        }
      ],
      "description": "Download the target as a file; a string suggests the file name. Only for a `reloadDocument` link."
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
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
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

- `button/variants#xs` — Compare all seven variants across the four text-button sizes.
- `button/variants#sm` — Compare all seven variants across the four text-button sizes.
- `button/variants#primary` — Compare all seven variants across the four text-button sizes.
- `button/variants#lg` — Compare all seven variants across the four text-button sizes.
- `button/variants#secondary` — Compare all seven variants across the four text-button sizes.
- `button/variants#outline` — Compare all seven variants across the four text-button sizes.
- `button/variants#ghost` — Compare all seven variants across the four text-button sizes.
- `button/variants#quiet` — Compare all seven variants across the four text-button sizes.
- `button/variants#danger` — Compare all seven variants across the four text-button sizes.
- `button/variants#link` — Compare all seven variants across the four text-button sizes.
- `button/sizes#sm` — Use MD by default and SM for toolbars and dense tables.
- `button/sizes#primary` — Use MD by default and SM for toolbars and dense tables.
- `button/sizes#lg` — Use MD by default and SM for toolbars and dense tables.
- `button/states#primary` — Compares the available states of Button. Use it for the main action of a view or dialog (one primary per area).
- `button/states#primary-2` — Compares the available states of Button. Use it for the main action of a view or dialog (one primary per area).
- `button/states#primary-3` — Compares the available states of Button. Use it for the main action of a view or dialog (one primary per area).
- `button/full-page-navigation#primary` — `reloadDocument` with `href` renders a plain `<a href>` that the Kit router never intercepts, so the browser makes the request: use it for an API route that sets a cookie and redirects to another site, a file download or a sign-out. Variants and sizes are unchanged; `loading` or `disabled` leave it without an href and out of the tab order. `target="_blank"` adds `rel="noopener noreferrer"` and a screen-reader note.
- `button/full-page-navigation#outline` — `reloadDocument` with `href` renders a plain `<a href>` that the Kit router never intercepts, so the browser makes the request: use it for an API route that sets a cookie and redirects to another site, a file download or a sign-out. Variants and sizes are unchanged; `loading` or `disabled` leave it without an href and out of the tab order. `target="_blank"` adds `rel="noopener noreferrer"` and a screen-reader note.
- `button/disabled-with-a-reason` — `disabled` with `disabledReason` keeps the button focusable (aria-disabled), ignores presses and explains why in a tooltip on hover and focus, so keyboard and screen reader users learn the reason. Without a reason it stays a native disabled button.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable props; use component events/actions with an app binding.
