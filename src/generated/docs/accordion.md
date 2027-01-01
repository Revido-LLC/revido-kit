# Accordion

> A stack of collapsible sections: one open at a time by default, or several with type="multiple".

- Status: **beta**
- Category: Layout
- Import: `import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/accordion

A stack of collapsible sections, built on React Aria's DisclosureGroup. Use
it for secondary detail that can hide (settings groups, filters, FAQ blocks),
with `type="multiple"` when readers compare several sections at once.
It is not a tab system for switching views, and not for one lone section:
use Disclosure for that.

The parts compose: `AccordionItem` per section, `AccordionTrigger` for its
heading row and `AccordionContent` for the panel. Variant and density flow to
every part through the Accordion style context.

## When to use

- Secondary detail that can hide: settings groups, filters, FAQs, property sections.
- Several sections a reader may compare at once: pass type="multiple".
- A framed standalone group: variant="bordered"; inside padded content or another section: variant="flush".
- Dense property rails: density="compact".

## When not to use

- Switching between views of the same object — use Tabs.
- One lone collapsible section with a count and header actions — use Disclosure.
- Content that must stay visible while reading the rest of the page.

## Keyboard

- Tab / Shift+Tab — move between section triggers
- Enter / Space — expand or collapse the focused section
- Each trigger is its own tab stop; there are no arrow-key moves between sections

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  | AccordionItem sections rendered inside the group. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `defaultExpandedKeys` | `Iterable<Key>` |  | Initially expanded item ids when uncontrolled. |
| `density` | `"default" \| "compact"` | `"default"` | Row height and type scale. `compact` fits property rails and dense panels. |
| `expandedKeys` | `Iterable<Key>` |  | Controlled set of expanded item ids. |
| `isCollapsible` | `boolean` | `true` | Whether the open section can be closed again. With `type="single"` and `false`, a press on the last open section is ignored. It governs user interaction only; a controlled `expandedKeys` always wins. |
| `onExpandedChange` | `((keys: Set<Key>) => void)` |  | Called with the next expanded set after a section toggles. |
| `type` | `"single" \| "multiple"` | `"single"` | How many sections may stay open. `single` keeps at most one; `multiple` lets each section toggle on its own. |
| `variant` | `"default" \| "bordered" \| "flush"` | `"default"` | Frame treatment. `default` separates items with hairlines, `bordered` adds a card frame, `flush` removes both for accordions nested in padded content. |
| `render` | `DOMRenderFunction<"div", DisclosureGroupRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |

## Sample

Short and complete, with made-up data.

```tsx
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@revido/kit";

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

## Examples

### Variants

Default separates items with hairlines, bordered adds a card frame, flush removes both for nested content.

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

### Multiple sections open

type="multiple" lets every section toggle on its own, for comparing settings side by side.

Usage fragment · Supply the application values shown below.

```tsx
<Accordion type="multiple" defaultExpandedKeys={["general", "billing"]}>
  <AccordionItem id="general">
    <AccordionTrigger>General</AccordionTrigger>
    <AccordionContent>Workspace name, timezone and default language.</AccordionContent>
  </AccordionItem>
  <AccordionItem id="billing">
    <AccordionTrigger>Billing</AccordionTrigger>
    <AccordionContent>Plan, invoices and payment method.</AccordionContent>
  </AccordionItem>
</Accordion>
```

### Keeps the last section open

isCollapsible={false} ignores a press on the only open section, so the reader always sees one panel.

Usage fragment · Supply the application values shown below.

```tsx
<Accordion isCollapsible={false} defaultExpandedKeys={["members"]}>
  <AccordionItem id="members">
    <AccordionTrigger>Members</AccordionTrigger>
    <AccordionContent>Invite teammates and manage their roles.</AccordionContent>
  </AccordionItem>
</Accordion>
```

### Compact rail

Compact density tightens rows and type for a property rail; pair it with flush inside padded panels.

Usage fragment · Supply the application values shown below.

```tsx
<Accordion variant="flush" density="compact" type="multiple" defaultExpandedKeys={["general"]}>
  <AccordionItem id="general">
    <AccordionTrigger>General</AccordionTrigger>
    <AccordionContent>Workspace name, timezone and default language.</AccordionContent>
  </AccordionItem>
</Accordion>
```

### Controlled expansion

Own the open set when another view (a summary, a saved layout) must reflect or change it.

Usage fragment · Supply the application values shown below.

```tsx
const [keys, setKeys] = useState<Set<string>>(new Set(["general"]));

<Accordion type="multiple" expandedKeys={keys} onExpandedChange={setKeys}>
  <AccordionItem id="general">
    <AccordionTrigger>General</AccordionTrigger>
    <AccordionContent>Workspace name, timezone and default language.</AccordionContent>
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
    "type": {
      "type": "string",
      "enum": [
        "single",
        "multiple"
      ],
      "description": "How many sections may stay open. `single` keeps at most one; `multiple`\nlets each section toggle on its own.",
      "default": "single"
    },
    "isCollapsible": {
      "type": "boolean",
      "description": "Whether the open section can be closed again. With `type=\"single\"` and\n`false`, a press on the last open section is ignored. It governs user\ninteraction only; a controlled `expandedKeys` always wins.",
      "default": true
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "bordered",
        "flush"
      ],
      "description": "Frame treatment. `default` separates items with hairlines, `bordered`\nadds a card frame, `flush` removes both for accordions nested in padded\ncontent.",
      "default": "default"
    },
    "density": {
      "type": "string",
      "enum": [
        "default",
        "compact"
      ],
      "description": "Row height and type scale. `compact` fits property rails and dense panels.",
      "default": "default"
    },
    "expandedKeys": {
      "x-kit-unsupported": "Iterable is a runtime collection; supply a JSON array or object binding.",
      "description": "Controlled set of expanded item ids."
    },
    "defaultExpandedKeys": {
      "x-kit-unsupported": "Iterable is a runtime collection; supply a JSON array or object binding.",
      "description": "Initially expanded item ids when uncontrolled."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "children": {
      "x-kit": "node",
      "description": "AccordionItem sections rendered inside the group."
    },
    "id": {
      "type": "string"
    },
    "isDisabled": {
      "type": "boolean"
    }
  },
  "additionalProperties": false
}
```

### Events

```json
[
  {
    "name": "onExpandedChange",
    "payload": {
      "x-kit-unsupported": "Set is a runtime collection; supply a JSON array or object binding."
    }
  }
]
```

## Candidates

- `accordion/sample` — A short, complete Accordion.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `expandedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultExpandedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onExpandedChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.
