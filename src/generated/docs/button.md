# Button

> Triggers an action. Pill-shaped; cobalt primary, soft-tint danger.

- Status: **stable**
- Category: Actions
- Import: `import { Button, HoldToConfirmButton } from "@revido-llc/kit";`
- Live docs: /design/components/button

The action primitive: pill-shaped, 32px by default, cobalt `primary`,
soft-tint `danger`.

Toggle: pass `aria-pressed` (true/false) for an on/off button such as a panel
toggle; the pressed state is styled and announced. Don't pair it with
`aria-expanded` on the same button.

Renders a native `<button>` driven by React Aria's `useButton`, with DOM
props merged in. That keeps it usable both inside React Aria triggers
(MenuTrigger, DialogTrigger) and as the `asChild` child of a Radix trigger.

## When to use

- The main action of a view or dialog (one primary per area).
- Secondary actions next to a primary one (secondary, outline or ghost).
- Navigation that should look like an action — pass `href`.

## When not to use

- Inline navigation in text — use a link.
- Toggling a setting — use Switch or a segmented Tabs. (A panel/surface open-close toggle is the exception: `aria-pressed`.)
- Destructive actions without confirmation — pair danger with a confirm dialog.

## Keyboard

- Enter / Space — activate (or toggle, with aria-pressed)
- Tab — move focus (soft cobalt halo)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `asChild` | `boolean` | `false` | Render the single child (e.g. a Next `<Link>`) with button styles instead of a `<button>`. |
| `href` | `string` |  | Navigate on press through the Kit router (client-side in Next via NextKitProvider). |
| `loading` | `boolean` | `false` | Shows a spinner, keeps the width, and blocks presses. |
| `onPress` | `(() => void)` |  | React Aria press handler (mouse, touch, keyboard, screen reader). `onClick` works too. |
| `onPressEnd` | `((event: PressEvent) => void)` |  | React Aria press end (release, pointer leaving the button, or key up). |
| `onPressStart` | `((event: PressEvent) => void)` |  | React Aria press start (pointer down, or Space/Enter down). Used by `HoldToConfirmButton`. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "default" \| "icon-xs" \| "icon-sm" \| "icon" \| "icon-lg"` | `"md"` |  |
| `variant` | `"link" \| "outline" \| "default" \| "secondary" \| "destructive" \| "primary" \| "danger" \| "ghost"` | `"primary"` |  |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

## Examples

### Variants

One primary per area; danger is a soft tint, never a filled red.

```tsx
<Button>Save</Button>
<Button variant="secondary">Cancel</Button>
<Button variant="outline">Export</Button>
<Button variant="ghost">More</Button>
<Button variant="danger">Delete</Button>
<Button variant="link">Learn more</Button>
```

### Sizes

md (32px) is the default; sm (28px) for toolbars and dense tables.

```tsx
<Button size="sm">Filter</Button>
<Button>Save</Button>
<Button size="lg">Create project</Button>
```

### Leading icon

Icon before the label for creation and file actions; 16px, stroke follows the text colour.

```tsx
<Button><Plus /> New task</Button>
<Button variant="secondary"><ListFilter /> Filter</Button>
<Button variant="danger"><Trash2 /> Delete</Button>
```

### Trailing icon

After the label for menus (chevron), next steps (arrow) and external destinations.

```tsx
<Button variant="secondary">Status <ChevronDown /></Button>
<Button>Continue <ArrowRight /></Button>
```

### Icon only

Square sizes matching each text size (24/28/32/36). Always pass aria-label; add a Tooltip.

```tsx
<Button variant="ghost" size="icon" aria-label="More actions"><MoreHorizontal /></Button>
<Button variant="outline" size="icon-sm" aria-label="Add"><Plus /></Button>
```

### Hold to confirm

HoldToConfirmButton fires onConfirm only after the press is held (mouse, touch, or Space/Enter); a fill shows progress and releasing early cancels. AlertDialog uses it for confirmMode="hold".

```tsx
<HoldToConfirmButton variant="danger" onConfirm={deleteProject}>
  <Trash2 /> Hold to delete
</HoldToConfirmButton>
<HoldToConfirmButton holdDurationMs={2000} onConfirm={publish}>Hold to publish (2s)</HoldToConfirmButton>
```

### Toggle (pressed)

`aria-pressed` turns a Button into an on/off toggle: the pressed tint is built in. Use it for opening and closing a panel or surface from a fixed control (e.g. the ERP header's Rev button).

```tsx
const [open, setOpen] = useState(false);
<Button variant="ghost" aria-pressed={open} onPress={() => setOpen(!open)}>
  <Sparkles /> Rev
</Button>
```

### States

```tsx
<Button loading>Saving</Button>
<Button disabled>Disabled</Button>
<Button href="/projects">Open projects</Button>
```

## Tokens

- `--primary` — Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-hover` — Hovered primary fill. (oklch(0.48 0.2065 269.41) / dark oklch(0.68 0.168 269.41))
- `--secondary` — Secondary (neutral) control fill. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.6 0.15 27 / 10%) / dark oklch(0.65 0.15 27 / 18%))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)
- `--size-control` — Default control height. (2rem)

## Related

- [Link](/design/components/link.md)
- [Menu](/design/components/menu.md)
- [Dialog](/design/components/dialog.md)
- [AlertDialog](/design/components/alert-dialog.md)
