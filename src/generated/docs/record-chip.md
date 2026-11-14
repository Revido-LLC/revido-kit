# RecordChip

> An inline, read-only record tag for chat prose with an optional hover preview.

- Status: **beta**
- Category: Data display
- Import: `import { RecordChip } from "@revido-llc/kit";`
- Live docs: /design/components/record-chip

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
| `avatarUrl` | `string` |  |  |
| `displayId` | `string` |  |  |
| `href` | `string` |  |  |
| `loading` | `boolean` | `false` |  |
| `onOpen` | `((event: { type: RecordType; }) => void)` |  |  |
| `preview` | `ReactNode` |  |  |

## Examples

### Every record type

```tsx
<RecordChip type="feature" displayId="HBR-WEB-1" label="Navigation" />
```

### Preview and loading

```tsx
<RecordChip type="feature" label="Navigation" preview={<RecordPreview type="feature" title="Navigation" />} />
```

### Long label in prose

```tsx
<p>Please review <RecordChip type="proposal" displayId="ACME-P2" label={proposal.title} /> before Friday.</p>
```

### Light and dark

```tsx
<RecordChip type="task" label="Review scope" />
```

## Tokens

- `--muted` — Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--foreground` — Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))

## Related

- [RecordPreview](/design/components/record-preview.md)
- [HoverCard](/design/components/hover-card.md)
- ReferenceChip (not in the Kit yet)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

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
      "type": "string"
    },
    "href": {
      "type": "string"
    },
    "loading": {
      "type": "boolean",
      "default": false
    },
    "preview": {
      "x-kit": "node"
    },
    "avatarUrl": {
      "type": "string"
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

- `record-chip/every-record-type` — Every record type
- `record-chip/light-and-dark` — Light and dark

## Unsupported props

- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
