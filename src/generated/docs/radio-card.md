# RadioCard

> Radio options as cards with a leading logo, a title, a description and a trailing price.

- Status: **beta**
- Category: Forms
- Import: `import { RadioCard, RadioCardGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/radio-card

One option of a `RadioCardGroup`: a radio on a card surface with an optional
leading logo, a title and description, and a trailing price. The selected
card is tinted with a primary border.

## When to use

- Choosing one option that needs a logo, a description or a price: carrier, plan, delivery method.

## When not to use

- Short text-only options — use RadioGroup.
- Many options — use Select.

## Keyboard

- Arrow keys — move and select
- Tab — enter and leave the group

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `ReactNode` |  | What the option is called. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `description` | `ReactNode` |  | One short line under the title. |
| `leading` | `ReactNode` |  | Before the title: a logo, icon or avatar. |
| `trailing` | `ReactNode` |  | After the title, at the end of the card: a price or a badge. |
| `value` (required) | `string` |  | The value of the radio button, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio#Value). |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `inputRef` | `Ref<HTMLInputElement>` |  | A ref for the HTML input element. |
| `isDisabled` | `boolean` |  | Whether the radio button is disabled or not. Shows that a selection exists, but is not available in that circumstance. |
| `onPress` | `((e: PressEvent) => void)` |  | Handler that is called when the press is released over the target. |
| `render` | `DOMRenderFunction<"div", RadioFieldRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |

## Examples

### Carrier choice

Each card has the carrier logo, a title, a line of description and the price; the selected card is tinted.

Usage fragment · Supply the application values shown below.

```tsx
<RadioCardGroup label="Carrier" value={value} onChange={setValue}>
  <RadioCard value="dpd" title="DPD Classic" description="1-2 days" leading={<Logo />} trailing="€6.20" />
</RadioCardGroup>
```

### Side by side

Short cards stand side by side, all equally wide, and stack where there is no room for two.

Usage fragment · Supply the application values shown below.

```tsx
<RadioCardGroup label="Plan" orientation="horizontal" defaultValue="team">
  <RadioCard value="solo" title="Solo" description="One person" />
  <RadioCard value="team" title="Team" description="Up to 20 people" />
  <RadioCard value="company" title="Company" description="No limit" />
</RadioCardGroup>
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--radius-card` — Cards and panels. (0.75rem)

## Related

- [RadioGroup](https://kit.revido.co/components/radio-group.md)
- [Select](https://kit.revido.co/components/select.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `description`, `leading`, `trailing`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "x-kit": "node",
      "description": "What the option is called."
    },
    "description": {
      "x-kit": "node",
      "description": "One short line under the title."
    },
    "leading": {
      "x-kit": "node",
      "description": "Before the title: a logo, icon or avatar."
    },
    "trailing": {
      "x-kit": "node",
      "description": "After the title, at the end of the card: a price or a badge."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "value": {
      "type": "string"
    },
    "isDisabled": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "title",
    "value"
  ]
}
```

## Candidates

- `radio-card/side-by-side` — Short cards stand side by side, all equally wide, and stack where there is no room for two.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
