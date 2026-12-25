# RecordChip

> An inline, read-only record tag for chat prose with an optional hover preview.

- Status: **beta**
- Category: Data display
- Import: `import { RecordChip } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/record-chip

Read-only inline record reference for message and document prose.

## When to use

- Name a known, available record or person inside a message.

## When not to use

- Unavailable records: render the saved label as plain text.
- Composer references: use ReferenceChip.

## Keyboard

- Tab focuses a linked chip.
- Focus opens its preview; Escape closes it.
- Cmd/Ctrl-click follows its page link.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  | Resolved display label, or the saved label while loading. Omit the mention prefix. |
| `type` (required) | `RecordType` |  | One of the 11 supported record types. |
| `avatarUrl` | `string` |  | Picture of the person or company. |
| `displayId` | `string` |  | Readable record ID, such as `ENG-123`. |
| `href` | `string` |  | Where the chip links to. |
| `loading` | `boolean` | `false` | Shows the loading state. |
| `onOpen` | `((event: { type: RecordType; }) => void)` |  | Called on a press, instead of following `href`. |
| `preview` | `ReactNode` |  | Record preview shown on hover or focus. |

## Examples

### Every record type

Shows every record type with RecordChip. Use it for name a known, available record or person inside a message.

Usage fragment · Supply the application values shown below.

```tsx
<RecordChip type="feature" displayId="HBR-WEB-1" label="Navigation" />
```

### Preview and loading

Shows preview and loading with RecordChip. Use it for name a known, available record or person inside a message.

Usage fragment · Supply the application values shown below.

```tsx
<RecordChip type="feature" label="Navigation" preview={<RecordPreview type="feature" title="Navigation" />} />
```

### Long label in prose

Shows long label in prose with RecordChip. Use it for name a known, available record or person inside a message.

Usage fragment · Supply the application values shown below.

```tsx
<p>Please review <RecordChip type="proposal" displayId="ACME-P2" label={proposal.title} /> before Friday.</p>
```

### Compact anatomy

One 24px chip: semantic icon, muted tabular ID, crisp title, and a primary-tinted hover/press lift when interactive.

Usage fragment · Supply the application values shown below.

```tsx
<RecordChip type="deal" displayId="ACME-D2" label="Renewal" href="/deals/2" />
```

### Light and dark

Shows light and dark with RecordChip. Use it for name a known, available record or person inside a message.

Usage fragment · Supply the application values shown below.

```tsx
<RecordChip type="task" label="Review scope" />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [RecordPreview](https://kit.revido.co/components/record-preview.md)
- [HoverCard](https://kit.revido.co/components/hover-card.md)
- ReferenceChip (not in the Kit yet)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `preview`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "type": {
      "type": "string",
      "enum": [
        "person",
        "client",
        "deal",
        "proposal",
        "project",
        "feature",
        "module",
        "task",
        "bug",
        "meeting",
        "doc"
      ],
      "description": "One of the 11 supported record types."
    },
    "label": {
      "type": "string",
      "description": "Resolved display label, or the saved label while loading. Omit the mention prefix."
    },
    "displayId": {
      "type": "string",
      "description": "Readable record ID, such as `ENG-123`."
    },
    "href": {
      "type": "string",
      "description": "Where the chip links to."
    },
    "loading": {
      "type": "boolean",
      "description": "Shows the loading state.",
      "default": false
    },
    "preview": {
      "x-kit": "node",
      "description": "Record preview shown on hover or focus."
    },
    "avatarUrl": {
      "type": "string",
      "description": "Picture of the person or company."
    }
  },
  "additionalProperties": false,
  "required": [
    "type",
    "label"
  ]
}
```

### Events

```json
[
  {
    "name": "onOpen",
    "payload": {
      "type": "object",
      "properties": {
        "type": {
          "type": "string",
          "enum": [
            "person",
            "client",
            "deal",
            "proposal",
            "project",
            "feature",
            "module",
            "task",
            "bug",
            "meeting",
            "doc"
          ]
        }
      },
      "required": [
        "type"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `record-chip/every-record-type` — Shows every record type with RecordChip. Use it for name a known, available record or person inside a message.
- `record-chip/compact-anatomy` — One 24px chip: semantic icon, muted tabular ID, crisp title, and a primary-tinted hover/press lift when interactive.
- `record-chip/light-and-dark` — Shows light and dark with RecordChip. Use it for name a known, available record or person inside a message.

## Unsupported props

- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
