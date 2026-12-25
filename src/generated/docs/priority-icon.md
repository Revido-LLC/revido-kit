# PriorityIcon

> The Kit priority glyph family: increasing bars, an urgent alert, and no priority.

- Status: **stable**
- Category: Data display
- Import: `import { PriorityIcon } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/priority-icon

The Kit priority glyph family: increasing bars, an urgent alert, and no priority.

## When to use

- Use PriorityIcon in Option.

## When not to use

- Use Option for the full pattern.

## Keyboard

- This data model has no keyboard handler; the owning picker handles option navigation and selection.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `level` (required) | `"none" \| "low" \| "medium" \| "high" \| "urgent"` |  | Priority level shown by priority icon; set it from the item priority. |

See [Option](https://kit.revido.co/components/option.md) for the complete composition.

## Examples

### Option marks outside a picker

Shows PriorityIcon in the Option pattern. Use it when composing that part of Option.

Usage fragment · Supply the application values shown below.

```tsx
<OptionItemContent label="Projects" leading={{ kind: "icon", icon: "folder-kanban", tone: "primary" }} />
<OptionItemContent label="In progress" leading={{ kind: "status", category: "in-progress" }} />
<OptionLeadingContent leading={{ kind: "avatar", name: "Priya Nair" }} />
<PriorityIcon level="high" />
<PropertySelect label="Status" value="todo" onChange={setStatus} options={[{ id: "todo", label: "Todo" }, { id: "done", label: "Done" }]} />
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `border-input`

## Related

- [Select](https://kit.revido.co/components/select.md)
- [ComboBox](https://kit.revido.co/components/combo-box.md)
- [Menu](https://kit.revido.co/components/menu.md)
- [Command](https://kit.revido.co/components/command.md)
- [PropertySelect](https://kit.revido.co/components/property-select.md)
- [FilterBar](https://kit.revido.co/components/filter-bar.md)
- [StatusIcon](https://kit.revido.co/components/status-icon.md)
- [Avatar](https://kit.revido.co/components/avatar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "level": {
      "type": "string",
      "enum": [
        "none",
        "low",
        "medium",
        "high",
        "urgent"
      ],
      "description": "Priority level shown by priority icon; set it from the item priority."
    }
  },
  "additionalProperties": false,
  "required": [
    "level"
  ]
}
```

## Candidates

- `priority-icon/option-marks-outside-a-picker#priority-icon` — Reuse the same marks in rows and summaries, so a value looks the same everywhere.
