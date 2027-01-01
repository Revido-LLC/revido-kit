# Input

> Single-line native text input: 32px, 6px radius, cobalt focus halo. TextField wraps it with label and validation.

- Status: **stable**
- Category: Forms
- Import: `import { Input, TextField } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/input

Single-line text input: a native `<input>` with every input prop and `ref`,
so it works with react-hook-form `register`, `name`/form posts and Radix
wrappers. 32px tall (`size="compact"`: 28px), 6px radius, cobalt focus halo; set `aria-invalid` for
the error border. On touch screens it is 32px to press too, unless you set `hasTouchArea`.

Pair it with Label (`htmlFor`) in existing forms. New forms should prefer
TextField (label, description and validation wired by React Aria).

## When to use

- New forms: TextField (label, description, error wired by React Aria).
- Existing react-hook-form / native forms: bare Input + Label with `htmlFor`.

## When not to use

- Numbers with steppers or currency — use NumberField.
- Dates — use DatePicker.
- Picking from a list — use Select or ComboBox.
- Search boxes with a clear button — use SearchField.

## Keyboard

- Tab — move focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `hasTouchArea` | `boolean` | `false` | Makes the input 44px high to press on touch screens, as in `TextField`; it looks the same. It puts an element around the input, which then fills that element: set a width on the parent, not with `className`. |
| `shape` | `ControlShape` | `"control"` | Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. |
| `size` | `ControlSize \| number` | `"md"` | `"sm"`, `"md"` (default), or `"lg"`, matching Button, Select and SearchField. Deprecated: a number is the native `size` attribute (width in characters); pass `size` as `"md" \| "compact"`. Numeric `size` is forwarded to the native attribute for compatibility and keeps md. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for the input; choose the variant that matches its context and emphasis. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### TextField

Label, description and validation in one component — the default for new forms.

Usage fragment · Supply the application values shown below.

```tsx
<TextField label="Project name" description="Visible to the client." />
<TextField label="Email" type="email" isRequired errorMessage="Enter a valid email." />
```

### Label action

`labelAction` sits at the end of the label row, for a secondary action such as a password reset link.

Usage fragment · Supply the application values shown below.

```tsx
<TextField
  label="Password"
  type="password"
  labelAction={<Link size="label" href="/forgot-password">Forgot password?</Link>}
/>
```

### Units inside the field

`startAdornment` / `endAdornment` keep a currency symbol or code, a unit or an icon inside the field frame, so the value reads as one amount. Pressing the unit focuses the input; right-align numbers with `inputClassName="text-end"`. Single-line only. For parsed money use NumberField.

Usage fragment · Supply the application values shown below.

```tsx
<TextField label="Unit price" startAdornment="€" endAdornment="EUR" inputClassName="text-end" />
```

### Joined addons and copy

Flush `prefix` and `suffix` segments plus a built-in `copyable` button remain JSON-composable for URLs, webhooks and tokens.

Usage fragment · Supply the application values shown below.

```tsx
<TextField label="Workspace URL" prefix="https://" suffix=".trailhead.example" defaultValue="willow" />
<TextField label="Webhook URL" prefix="https://" value="hooks.trailhead.example/v1/ingest" isReadOnly copyable />
```

### Bare input

For existing forms: pair with Label via `htmlFor`; set `aria-invalid` for the error border. With `hasTouchArea` it is 44px high to press on touch screens, as TextField is; then set a width on the element around it.

Usage fragment · Supply the application values shown below.

```tsx
<Label htmlFor="client">Client</Label>
<Input id="client" hasTouchArea {...register("client")} />
```

### Compact

`size="compact"` is 28px for dense toolbars and filter rows; prefer it over `className="h-(--size-step-7)"`.

Usage fragment · Supply the application values shown below.

```tsx
<Input size="compact" placeholder="Filter tasks" aria-label="Filter tasks" />
```

### States

Compares the available states of Input. Use it for new forms: TextField (label, description, error wired by React Aria).

Usage fragment · Supply the application values shown below.

```tsx
<Input aria-invalid />
<Input disabled />
```

### Search

A search box wants SearchField: it brings the leading magnifier and the clear button. Don't position an icon over an Input.

Usage fragment · Supply the application values shown below.

```tsx
<SearchField aria-label="Filter tasks" placeholder="Filter tasks" />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--border-strong` — Emphasised separators: hovered cards, split views. (oklch(0.13 0.0044 75 / 26%) / dark oklch(1 0 75 / 24%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--foreground-quaternary` — Disabled text and decorative icons only. Fails AA on purpose: never use it for text someone must read. (oklch(0.6 0.0077 75) / dark oklch(0.5 0.008 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Label](https://kit.revido.co/components/label.md)
- [Textarea](https://kit.revido.co/components/textarea.md)
- [NumberField](https://kit.revido.co/components/number-field.md)
- [SearchField](https://kit.revido.co/components/search-field.md)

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
    "size": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "sm",
            "md",
            "lg",
            "compact"
          ]
        },
        {
          "type": "number"
        }
      ],
      "description": "`\"sm\"`, `\"md\"` (default), or `\"lg\"`, matching Button, Select and SearchField.\nDeprecated: a number is the native `size` attribute (width in characters); pass `size` as\n`\"md\" | \"compact\"`. Numeric `size` is forwarded to the native attribute for compatibility and keeps md.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the input; choose the variant that matches its context and emphasis.",
      "default": "default"
    },
    "shape": {
      "type": "string",
      "enum": [
        "control",
        "button",
        "pill"
      ],
      "description": "Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round.",
      "default": "control"
    },
    "hasTouchArea": {
      "type": "boolean",
      "description": "Makes the input 44px high to press on touch screens, as in `TextField`; it looks the same. It puts an element around\nthe input, which then fills that element: set a width on the parent, not with `className`.",
      "default": false
    },
    "children": {
      "x-kit": "node"
    },
    "defaultChecked": {
      "type": "boolean"
    },
    "defaultValue": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        },
        {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      ]
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "rel": {
      "type": "string"
    },
    "checked": {
      "type": "boolean"
    },
    "disabled": {
      "type": "boolean"
    },
    "form": {
      "type": "string"
    },
    "name": {
      "type": "string"
    },
    "readOnly": {
      "type": "boolean"
    },
    "required": {
      "type": "boolean"
    },
    "type": {
      "type": "string"
    },
    "value": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        {
          "type": "number"
        }
      ]
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `input/states#input` — Compares the available states of Input. Use it for new forms: TextField (label, description, error wired by React Aria).
- `input/states#input-2` — Compares the available states of Input. Use it for new forms: TextField (label, description, error wired by React Aria).

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
