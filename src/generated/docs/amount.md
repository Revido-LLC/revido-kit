# Amount

> A formatted number with tabular numerals, a typographic minus, optional sign and sign-driven tone — money, counts, percents or custom units in the Kit locale.

- Status: **beta**
- Category: Data display
- Import: `import { Amount } from "@revido-llc/kit";`
- Live docs: /design/components/amount

A tabular, locale-aware number display for quantities, money and signed changes.
Use in table cells, stats and summaries; use NumberField to edit a value.

## When to use

- Money and quantities in tables, stats, timelines and summaries.
- Signed changes: pass signDisplay="exceptZero" and tone="sign".

## When not to use

- Editing a number — use NumberField.
- A rail property pill — use PropertyValue.
- Status words — use Badge or InlineStatus.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` (required) | `number \| null \| undefined` |  | Major units by default. Null and undefined render fallback. Must be finite. |
| `accessibleLabel` | `string` |  | Spoken replacement for the visible amount, or for the fallback when the value is empty. |
| `fallback` | `ReactNode` | `"—"` | Visible fallback for null or undefined values. A non-empty string fallback is also what screen readers hear. |
| `fallbackLabel` | `string` | `"Not available"` | Spoken text for the default, an empty string or a non-string fallback. Pass a translation for non-English UIs. |
| `format` | `AmountFormat` |  | Intl formatting options. Decimal values default to two fraction digits. |
| `locale` | `string` |  | BCP 47 locale override; defaults to KitProvider locale. |
| `minorUnits` | `boolean` | `false` | Treat value as an integer in currency minor units (integer cents input); requires currency style. |
| `signDisplay` | `"auto" \| "exceptZero" \| "always" \| "never"` | `"auto"` | Controls whether plus and minus signs are shown. |
| `tone` | `AmountTone` | `"default"` | Text colour. "sign" follows the value's sign after rounding: success above zero, danger below, secondary for a value that rounds to zero. It does not follow `signDisplay`, so `signDisplay="never"` with `tone="sign"` shows the magnitude and lets colour carry the direction (pair it with `accessibleLabel` for screen readers). |
| `unit` | `string` |  | Quiet suffix for units Intl cannot name, such as "pts". |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |

## Examples

### Signs and tones

```tsx
<Amount value={-1.5} signDisplay="exceptZero" tone="sign" />
```

### Money, percent and units

```tsx
<Amount value={48250} minorUnits format={{ style: "currency", currency: "USD" }} />  // $482.50
```

### In a stat and a table cell

```tsx
<StatCard label="Balance" value={<Amount value={1234.5} format={{ style: "currency", currency: "USD" }} />} />
<DataTable aria-label="Payments" data={rows} columns={columns} columnAlign={{ value: "end" }} />
```

### Missing value

```tsx
<Amount value={null} />
```

## Tokens

- `--foreground` — Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--primary-text` — Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--success` — success text, icons and solid fills (AA on surfaces). (oklch(0.5 0.13 150) / dark oklch(0.79 0.13 150))
- `--warning` — warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--destructive` — destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.68 0.19 27))

## Related

- [StatCard](/design/components/stat-card.md)
- [StatGroup](/design/components/stat-group.md)
- [Breakdown](/design/components/breakdown.md)
- [NumberField](/design/components/number-field.md)
- [Timeline](/design/components/timeline.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `fallback`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "value": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ],
      "description": "Major units by default. Null and undefined render fallback. Must be finite."
    },
    "format": {
      "type": "object",
      "properties": {
        "compactDisplay": {
          "type": "string",
          "enum": [
            "short",
            "long"
          ]
        },
        "notation": {
          "type": "string",
          "enum": [
            "standard",
            "scientific",
            "engineering",
            "compact"
          ]
        },
        "unit": {
          "type": "string"
        },
        "unitDisplay": {
          "type": "string",
          "enum": [
            "short",
            "long",
            "narrow"
          ]
        },
        "style": {
          "type": "string",
          "enum": [
            "currency",
            "decimal",
            "percent",
            "unit"
          ]
        },
        "currency": {
          "type": "string"
        },
        "currencyDisplay": {
          "type": "string",
          "enum": [
            "code",
            "name",
            "narrowSymbol",
            "symbol"
          ]
        },
        "minimumFractionDigits": {
          "type": "number"
        },
        "maximumFractionDigits": {
          "type": "number"
        }
      },
      "additionalProperties": false,
      "description": "Intl formatting options. Decimal values default to two fraction digits."
    },
    "minorUnits": {
      "type": "boolean",
      "description": "Treat value as an integer in currency minor units (integer cents input); requires currency style.",
      "default": false
    },
    "signDisplay": {
      "type": "string",
      "enum": [
        "auto",
        "exceptZero",
        "always",
        "never"
      ],
      "description": "Controls whether plus and minus signs are shown.",
      "default": "auto"
    },
    "tone": {
      "type": "string",
      "enum": [
        "default",
        "secondary",
        "primary",
        "success",
        "warning",
        "danger",
        "sign"
      ],
      "description": "Text colour. \"sign\" follows the value's sign after rounding: success above zero, danger below, secondary for\na value that rounds to zero. It does not follow `signDisplay`, so `signDisplay=\"never\"` with `tone=\"sign\"`\nshows the magnitude and lets colour carry the direction (pair it with `accessibleLabel` for screen readers).",
      "default": "default"
    },
    "unit": {
      "type": "string",
      "description": "Quiet suffix for units Intl cannot name, such as \"pts\"."
    },
    "fallback": {
      "x-kit": "node",
      "description": "Visible fallback for null or undefined values. A non-empty string fallback is also what screen readers hear.",
      "default": "—"
    },
    "fallbackLabel": {
      "type": "string",
      "description": "Spoken text for the default, an empty string or a non-string fallback. Pass a translation for non-English UIs.",
      "default": "Not available"
    },
    "accessibleLabel": {
      "type": "string",
      "description": "Spoken replacement for the visible amount, or for the fallback when the value is empty."
    },
    "locale": {
      "type": "string",
      "description": "BCP 47 locale override; defaults to KitProvider locale."
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "value"
  ]
}
```

## Candidates

- `amount/signs-and-tones` — Signs and tones
- `amount/money-percent-and-units` — Money, percent and units
- `amount/missing-value` — Missing value

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
