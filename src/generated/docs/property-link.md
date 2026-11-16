# PropertyLink

> Quiet link or branch value in a property row; editing opens a compact TextField popover.

- Status: **stable**
- Category: Forms
- Import: `import { PropertyLink } from "@revido-llc/kit";`
- Live docs: /design/components/property-link

Ghost link/reference value with a compact TextField popover. Use inside
PropertyField for preview URLs, branches and evidence links; use Link for
navigation without editing and TextField for conventional forms.

## When to use

- Preview, branch/PR and evidence rows in record rails.
- Keep one fixed label column with PropertyField.

## When not to use

- Navigation only — use Link.
- Full form entry — use TextField.

## Keyboard

- Enter/Space — open editor
- Enter — finish editing
- Escape — dismiss editor

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `onChange` (required) | `(value: string) => void` |  |  |
| `value` (required) | `string` |  | A URL or a short reference such as a branch name. |
| `emptyLabel` | `string` |  |  |
| `isDisabled` | `boolean` |  |  |
| `isRequired` | `boolean` |  |  |
| `onBlur` | `(() => void)` |  | Existing auto-save consumers can commit on editor blur. |
| `placeholder` | `string` |  |  |
| `size` | `ControlSize` | `"sm"` |  |
| `variant` | `ControlVariant` | `"ghost"` |  |

## Examples

### URL value

```tsx
<PropertyField label="Preview link"><PropertyLink label="Preview link" value={url} onChange={setUrl} /></PropertyField>
```

### Empty and disabled

```tsx
<PropertyLink label="Preview link" value="" onChange={setUrl} isDisabled />
```

### Branch reference

```tsx
<PropertyLink label="Branch/PR link" value={branch} onChange={setBranch} />
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `control-compact`

## Related

- [PropertyField](/design/components/property-field.md)
- TextField (not in the Kit yet)
- [Link](/design/components/link.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string"
    },
    "value": {
      "type": "string",
      "description": "A URL or a short reference such as a branch name."
    },
    "placeholder": {
      "type": "string"
    },
    "emptyLabel": {
      "type": "string"
    },
    "isDisabled": {
      "type": "boolean"
    },
    "isRequired": {
      "type": "boolean"
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "default": "sm"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "default": "ghost"
    }
  },
  "additionalProperties": false,
  "required": [
    "label",
    "value"
  ]
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "type": "string"
    }
  },
  {
    "name": "onBlur",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `property-link/url-value` — URL value (documented: Prop value is not a literal or binding.)

## Unsupported props

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onBlur` — Event handlers are not settable props; use component events/actions with an app binding.
