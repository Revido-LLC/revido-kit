# AccordionTrigger

> The heading row of an {@link AccordionItem}: a real button in a level-3
heading, labelled by its children, with the rotating chevron on the start
side.

- Status: **beta**
- Category: Layout
- Import: `import { AccordionTrigger } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/accordion-trigger

The heading row of an {@link AccordionItem}: a real button in a level-3
heading, labelled by its children, with the rotating chevron on the start
side. React Aria wires `aria-expanded` and `aria-controls` to the section's
panel, and Enter, Space and pointer presses toggle it.

## When to use

- Use AccordionTrigger in Accordion.

## When not to use

- Use Accordion for the full pattern.

## Keyboard

- Tab / Shift+Tab — move between section triggers
- Enter / Space — expand or collapse the focused section
- Each trigger is its own tab stop; there are no arrow-key moves between sections

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Trigger label or heading content for the accordion section. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `form` | `string` |  | The `<form>` element to associate the button with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button#form). |
| `isDisabled` | `boolean` |  | Whether the button is disabled. |
| `isPending` | `boolean` |  | Whether the button is in a pending state. This disables press and hover events while retaining focusability, and announces the pending state to screen readers. |
| `name` | `string` |  | Submitted as a pair with the button's value as part of the form data. |
| `onPress` | `((e: PressEvent) => void)` |  | Handler that is called when the press is released over the target. |
| `render` | `DOMRenderFunction<"button", ButtonRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `type` | `"button" \| "submit" \| "reset"` | `'button'` | The behavior of the button when used in an HTML form. |
| `value` | `string` |  | The value associated with the button's name when it's submitted with the form data. |

## Sample

Short and complete, with made-up data.

```tsx
import { AccordionTrigger, Accordion, AccordionItem, AccordionContent } from "@revido/kit";

export function Example() {
  return (
    <Accordion variant="bordered">
      <AccordionItem id="delivery">
        <AccordionTrigger>Delivery</AccordionTrigger>
        <AccordionContent>Orders leave the same day.</AccordionContent>
      </AccordionItem>
      <AccordionItem id="returns">
        <AccordionTrigger>Returns</AccordionTrigger>
        <AccordionContent>Send items back within 30 days.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

See [Accordion](https://kit.revido.co/components/accordion.md) for the complete composition.

## Examples

### Variants

Shows AccordionTrigger in the Accordion pattern. Use it when composing that part of Accordion.

Usage fragment · Supply the application values shown below.

```tsx
<Accordion variant="bordered" defaultExpandedKeys={["general"]}>
  <AccordionItem id="general">
    <AccordionTrigger>General</AccordionTrigger>
    <AccordionContent>Workspace name, timezone and default language.</AccordionContent>
  </AccordionItem>
  <AccordionItem id="members">
    <AccordionTrigger>Members</AccordionTrigger>
    <AccordionContent>Invite teammates and manage their roles.</AccordionContent>
  </AccordionItem>
</Accordion>
```

## Tokens

- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-card` — Cards and panels. (0.75rem)
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--size-step-4` — Kit inner-part size scale step 4 (16px). Parent layouts own component dimensions. (1rem)

## Related

- [Disclosure](https://kit.revido.co/components/disclosure.md)
- [Tabs](https://kit.revido.co/components/tabs.md)
- [Card](https://kit.revido.co/components/card.md)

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
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "children": {
      "x-kit": "node",
      "description": "Trigger label or heading content for the accordion section."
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
    "children"
  ]
}
```

## Candidates

- `accordion-trigger/sample` — A short, complete AccordionTrigger.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
