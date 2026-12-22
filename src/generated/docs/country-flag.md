# CountryFlag

> A small SVG flag for an ISO 3166-1 alpha-2 country code. Decorative: the country name beside it is the label.

- Status: **beta**
- Category: Data display
- Import: `import { CountryFlag } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/country-flag

A small SVG country flag. Use it beside a country name (pickers, address and phone fields, tables).
It is SVG on purpose: emoji flags render as two letters on Windows. The flag is decorative
(`aria-hidden`); the country name next to it is the accessible label. The drawings load when the first
flag is shown; until then, and for an unknown code, it renders an empty box of the same size so rows stay aligned. Not for a standalone image: it has no text alternative.

## When to use

- Next to a country name in a table, a card or a summary line.
- Anywhere a flag must show on Windows: emoji flags render there as two letters.

## When not to use

- Picking a country: use CountrySelect, which shows the flag on every option and on the selected value.
- A language switcher: a flag is a country, not a language.

## Keyboard

- The flag has no focus stop or keyboard action; it is hidden from assistive technology and the country name beside it is read.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `country` (required) | `string` |  | ISO 3166-1 alpha-2 code of the country to show, e.g. `"NL"`; case does not matter. |
| `size` | `"lg" \| "md" \| "sm"` | `"sm"` | `sm` 16px wide (default, matches option rows), `md` 20px, `lg` 24px. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Sizes

16, 20 and 24 px wide; the height follows the 3:2 ratio.

Usage fragment · Supply the application values shown below.

```tsx
<CountryFlag country="NL" size="md" />
```

### Beside a country name

The flag is hidden from assistive technology; the visible name is the accessible label.

Usage fragment · Supply the application values shown below.

```tsx
<span className="flex items-center gap-2"><CountryFlag country="GB" />United Kingdom</span>
```

## Tokens

- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `radius-sm`

## Related

- [CountrySelect](https://kit.revido.co/components/country-select.md)
- [AddressFields](https://kit.revido.co/components/address-fields.md)
- [PhoneField](https://kit.revido.co/components/phone-field.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "country": {
      "type": "string",
      "description": "ISO 3166-1 alpha-2 code of the country to show, e.g. `\"NL\"`; case does not matter."
    },
    "size": {
      "type": "string",
      "enum": [
        "lg",
        "md",
        "sm"
      ],
      "description": "`sm` 16px wide (default, matches option rows), `md` 20px, `lg` 24px.",
      "default": "sm"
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
  "x-kit-aria": true,
  "required": [
    "country"
  ]
}
```

## Candidates

- `country-flag/sizes` — 16, 20 and 24 px wide; the height follows the 3:2 ratio.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
