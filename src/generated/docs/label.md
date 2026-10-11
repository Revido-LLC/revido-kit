# Label

> Field label: 12px medium text, wired automatically inside React Aria fields.

- Status: **stable**
- Category: Forms
- Import: `import { Label } from "@revido-llc/kit";`
- Live docs: /design/components/label

Field label (12px, medium, secondary text). Inside a React Aria field
(TextField, Select, …) it is wired automatically; on its own it is a plain
`<label>` — pass `htmlFor`, as with the old shadcn Label.

An explicit `htmlFor` always wins: the label renders as a native `<label>`
and ignores any surrounding React Aria label slot, so a `<Label htmlFor>`
next to a `RadioGroupItem` stays linked to that item, not to the group.

Pass `isRequired` to show the required `*` marker.

Not for headings or section titles; use text styles for those.

## When to use

- Naming a form control — every input needs a visible label or an aria-label.
- Inside TextField/Select etc. (wired automatically), or with `htmlFor` next to a bare Input.

## When not to use

- Section titles or headings — use heading text styles.
- Helper text — use the field description.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `isRequired` | `boolean` |  | Marks the field as required: appends a destructive `*`. Visual only — set `isRequired` on the control (TextField, Select, …) for `aria-required` and validation; TextField forwards its own `isRequired` here. |
| `required` | `boolean` |  | Radix compatibility: prefer `isRequired`. |
| `elementType` | `string` |  |  |
| `render` | `DOMRenderFunction<"label", undefined>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

## Examples

### Required

`isRequired` appends a destructive `*`. It is visual only: also set `isRequired` on the control for `aria-required` and validation. TextField, Select and the other Kit fields show the marker automatically.

```tsx
<Label htmlFor="email" isRequired>Email</Label>
<Input id="email" type="email" required />

{/* Kit fields show the marker from their own isRequired */}
<TextField label="Company" isRequired />
```

### With an input

Bare Input + Label pair, linked with `htmlFor`/`id`.

```tsx
<Label htmlFor="email">Email</Label>
<Input id="email" type="email" />
```

## Tokens

- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- TextField (not in the Kit yet)
- [Input](/design/components/input.md)
