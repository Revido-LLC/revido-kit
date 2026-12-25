# ButtonGroup

> Arranges related Buttons in one row or column, optionally attached into a single segmented control.

- Status: **beta**
- Category: Actions
- Import: `import { ButtonGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/button-group

Lays out related Buttons in a row or column, optionally attached into one
segmented control. Give the group an `aria-label` (or `aria-labelledby`)
that names what the buttons act on: it is forwarded to `role="group"`.

The group scopes `size`, `variant` and `shape` through
{@link ButtonGroupStyleContext}; a Button or app wrapper reads them with
{@link useButtonGroupStyle}. Attached mode joins direct children with child
selectors, so wrap each button in nothing of your own.

## When to use

- Two to five related actions that read as one unit (Cancel/Save, Previous/Next, formatting tools).
- Attached mode for a segmented-looking control built from real Buttons (each one keeps its own action and label).
- Passing a shared size, variant or shape down to the buttons through the group's style context.

## When not to use

- One action: use a single Button.
- Exclusive selection with arrow-key navigation and one selected value: use SegmentedControl or Tabs.
- Unrelated actions spread across a page: place them with the page layout instead.

## Keyboard

- Tab moves through the group's buttons in order; each button keeps its own Enter and Space behaviour.
- The group itself adds no focus stop and no arrow-key navigation: that is SegmentedControl's job.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `gap` | `"md" \| "sm"` | `"sm"` | Space between buttons when not attached: `sm` 4px (default), `md` 8px. |
| `isAttached` | `boolean` | `false` | Join the buttons into one control: interior corners are squared and neighbouring borders collapse into a single seam. `gap` is ignored. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Row (default) or column. |
| `shape` | `"button" \| "control" \| "pill"` |  | Corners of the group's outer edge: `button` (default) follows the theme's buttons, `control` the fields, `pill` is always fully round. |
| `size` | `"lg" \| "md" \| "sm" \| "xs"` |  | Control size shared with the buttons through {@link useButtonGroupStyle}. |
| `variant` | `"danger" \| "ghost" \| "outline" \| "primary" \| "primary-outline" \| "quiet" \| "secondary"` |  | Action priority shared with the buttons through {@link useButtonGroupStyle}. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Row

The default: a horizontal group with a small gap between its actions.

Usage fragment · Supply the application values shown below.

```tsx
<ButtonGroup aria-label="Document actions">
  <Button variant="secondary">Cancel</Button>
  <Button>Save</Button>
</ButtonGroup>
```

### Attached

Interior corners square off and neighbouring borders collapse into one seam. Give the group a name; each button keeps its own label.

Usage fragment · Supply the application values shown below.

```tsx
<ButtonGroup aria-label="Text alignment" isAttached>
  <Button variant="outline">Start</Button>
  <Button variant="outline">Center</Button>
  <Button variant="outline">End</Button>
</ButtonGroup>
```

### Vertical

A column, attached here so the buttons read as one stacked control.

Usage fragment · Supply the application values shown below.

```tsx
<ButtonGroup aria-label="Record actions" orientation="vertical" isAttached>
  <Button variant="outline">Edit</Button>
  <Button variant="outline">Duplicate</Button>
  <Button variant="outline">Archive</Button>
</ButtonGroup>
```

### Gaps

sm (4px, default) keeps tight actions together; md (8px) gives them more air. Attached mode ignores the gap.

Usage fragment · Supply the application values shown below.

```tsx
<ButtonGroup aria-label="Tight actions" gap="sm">…</ButtonGroup>
<ButtonGroup aria-label="Loose actions" gap="md">…</ButtonGroup>
```

### Sizes

The group can scope a size for the buttons inside it; read it with useButtonGroupStyle in your own wrapper.

Usage fragment · Supply the application values shown below.

```tsx
<ButtonGroup aria-label="Paging" size="sm">
  <Button variant="outline" size="sm">Previous</Button>
  <Button variant="outline" size="sm">Next</Button>
</ButtonGroup>
```

### Icon toolbar

Icon-only buttons still need a label each; the group names the set.

Usage fragment · Supply the application values shown below.

```tsx
<ButtonGroup aria-label="Text formatting">
  <Button variant="ghost" size="icon-sm" aria-label="Bold"><Bold aria-hidden /></Button>
  <Button variant="ghost" size="icon-sm" aria-label="Italic"><Italic aria-hidden /></Button>
  <Button variant="ghost" size="icon-sm" aria-label="Underline"><Underline aria-hidden /></Button>
</ButtonGroup>
```

## Tokens

- `--radius-button` — Buttons, icon buttons, segmented tabs and button toolbars. A full pill unless the theme sets radius.button. (9999px)
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [Button](https://kit.revido.co/components/button.md)
- [Toolbar](https://kit.revido.co/components/toolbar.md)
- [SegmentedControl](https://kit.revido.co/components/segmented-control.md)
- [SplitButton](https://kit.revido.co/components/split-button.md)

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
    "orientation": {
      "type": "string",
      "enum": [
        "horizontal",
        "vertical"
      ],
      "description": "Row (default) or column.",
      "default": "horizontal"
    },
    "isAttached": {
      "type": "boolean",
      "description": "Join the buttons into one control: interior corners are squared and\nneighbouring borders collapse into a single seam. `gap` is ignored.",
      "default": false
    },
    "gap": {
      "type": "string",
      "enum": [
        "md",
        "sm"
      ],
      "description": "Space between buttons when not attached: `sm` 4px (default), `md` 8px.",
      "default": "sm"
    },
    "size": {
      "type": "string",
      "enum": [
        "lg",
        "md",
        "sm",
        "xs"
      ],
      "description": "Control size shared with the buttons through {@link useButtonGroupStyle}."
    },
    "variant": {
      "type": "string",
      "enum": [
        "danger",
        "ghost",
        "outline",
        "primary",
        "primary-outline",
        "quiet",
        "secondary"
      ],
      "description": "Action priority shared with the buttons through {@link useButtonGroupStyle}."
    },
    "shape": {
      "type": "string",
      "enum": [
        "button",
        "control",
        "pill"
      ],
      "description": "Corners of the group's outer edge: `button` (default) follows the theme's buttons, `control` the fields, `pill` is always fully round."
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
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `button-group/row` — The default: a horizontal group with a small gap between its actions.
- `button-group/attached` — Interior corners square off and neighbouring borders collapse into one seam. Give the group a name; each button keeps its own label.
- `button-group/vertical` — A column, attached here so the buttons read as one stacked control.
- `button-group/gaps#tight-actions` — sm (4px, default) keeps tight actions together; md (8px) gives them more air. Attached mode ignores the gap.
- `button-group/gaps#loose-actions` — sm (4px, default) keeps tight actions together; md (8px) gives them more air. Attached mode ignores the gap.
- `button-group/sizes` — The group can scope a size for the buttons inside it; read it with useButtonGroupStyle in your own wrapper.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
