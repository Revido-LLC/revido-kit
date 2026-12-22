# PropertyLink

> Quiet link or branch value in a property row; editing opens a compact TextField popover.

- Status: **stable**
- Category: Forms
- Import: `import { PropertyLink } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/property-link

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
| `label` (required) | `string` |  | Accessible name for the property link; provide it when the control needs a clear label. |
| `onChange` (required) | `(value: string) => void` |  | Receive changes from the property link; use it to update controlled application state. |
| `value` (required) | `string` |  | A URL or a short reference such as a branch name. |
| `emptyLabel` | `string` |  | Text for the empty control in the property link; customize it for the surrounding action. |
| `isDisabled` | `boolean` |  | Disable interaction with the property link; use it when the action is unavailable. |
| `isRequired` | `boolean` |  | Controls whether the property link required is shown or enabled; set it when that state applies. |
| `onBlur` | `(() => void)` |  | Existing auto-save consumers can commit on editor blur. |
| `placeholder` | `string` |  | Hint shown before a value is entered; use it to suggest the expected property link input. |
| `size` | `ControlSize` | `"sm"` | Control size for the property link; choose a compact size in dense layouts or a larger size for touch targets. |
| `variant` | `ControlVariant` | `"ghost"` | Visual treatment for the property link; choose the variant that matches its context and emphasis. |

## Examples

### URL value

Shows url value with PropertyLink. Use it to preview, branch/PR and evidence rows in record rails.

Usage fragment · Supply the application values shown below.

```tsx
<PropertyField label="Preview link"><PropertyLink label="Preview link" value={url} onChange={setUrl} /></PropertyField>
```

### Empty and disabled

Shows empty and disabled with PropertyLink. Use it to preview, branch/PR and evidence rows in record rails.

Usage fragment · Supply the application values shown below.

```tsx
<PropertyLink label="Preview link" value="" onChange={setUrl} isDisabled />
```

### Branch reference

Shows branch reference with PropertyLink. Use it to preview, branch/PR and evidence rows in record rails.

Usage fragment · Supply the application values shown below.

```tsx
<PropertyLink label="Branch/PR link" value={branch} onChange={setBranch} />
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `control-compact`

## Related

- [PropertyField](https://kit.revido.co/components/property-field.md)
- [TextField](https://kit.revido.co/components/text-field.md)
- [Link](https://kit.revido.co/components/link.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string",
      "description": "Accessible name for the property link; provide it when the control needs a clear label."
    },
    "value": {
      "type": "string",
      "description": "A URL or a short reference such as a branch name."
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown before a value is entered; use it to suggest the expected property link input."
    },
    "emptyLabel": {
      "type": "string",
      "description": "Text for the empty control in the property link; customize it for the surrounding action."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable interaction with the property link; use it when the action is unavailable."
    },
    "isRequired": {
      "type": "boolean",
      "description": "Controls whether the property link required is shown or enabled; set it when that state applies."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "Control size for the property link; choose a compact size in dense layouts or a larger size for touch targets.",
      "default": "sm"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the property link; choose the variant that matches its context and emphasis.",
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

- `property-link/url-value` — Shows url value with PropertyLink. Use it to preview, branch/PR and evidence rows in record rails. (documented: Prop value is not a literal or binding.)

## Unsupported props

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onBlur` — Event handlers are not settable props; use component events/actions with an app binding.
