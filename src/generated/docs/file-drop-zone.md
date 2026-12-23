# FileDropZone

> Accessible file drop and chooser with shared type and size validation.

- Status: **beta**
- Category: Forms
- Import: `import { FileDropZone } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/file-drop-zone

Accessible file intake through drag/drop or a keyboard-operated file chooser.
Use for attachments and import files. This component validates and reports files;
it does not upload them or replace an attachment list with upload progress.

Localize Kit-owned accessible names, actions and announcements with
`KitProvider messages` (or nested `KitProvider messages`). Existing
label/empty-state props still take precedence. The complete catalog is in
`@revido/kit/docs/localization.md`.

## When to use

- Collect attachments or import files before application-owned upload.

## When not to use

- Upload progress and existing attachments need a separate file list.

## Keyboard

- Tab to Choose files; Enter or Space opens the system file chooser.
- React Aria keyboard drag/drop also supports dropping file items.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  | Visible and accessible label. |
| `onFiles` (required) | `(files: File[]) => void` |  | Called only when the entire selection is valid; an invalid batch is rejected atomically. |
| `accept` | `string[]` | `[]` | MIME types, wildcard MIME families, or extensions (for example image/*, .pdf). |
| `isDisabled` | `boolean` | `false` | Disable interaction with the file drop zone; use it when the action is unavailable. |
| `maxSize` | `number` |  | Maximum bytes per file. |
| `multiple` | `boolean` | `true` | Allow several files in file drop zone; enable it when the upload accepts a batch. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### File types

Shows file types with FileDropZone. Use it to collect attachments or import files before application-owned upload.

Usage fragment · Supply the application values shown below.

```tsx
<FileDropZone label="CSV import" accept={[".csv"]} multiple={false} onFiles={importFiles} />
```

### Disabled

Shows disabled with FileDropZone. Use it to collect attachments or import files before application-owned upload.

Usage fragment · Supply the application values shown below.

```tsx
<FileDropZone label="Attachments" isDisabled onFiles={uploadFiles} />
```

### Proposal attachments

Shows proposal attachments with FileDropZone. Use it to collect attachments or import files before application-owned upload.

Usage fragment · Supply the application values shown below.

```tsx
<FileDropZone label="Proposal attachments" accept={[".pdf", "image/*"]} maxSize={5_000_000} onFiles={setFiles} />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-card` — Cards and panels. (0.5rem)
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))

## Related

- [Button](https://kit.revido.co/components/button.md)
- Progress (not in the Kit yet)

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
    "label": {
      "type": "string",
      "description": "Visible and accessible label."
    },
    "accept": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "MIME types, wildcard MIME families, or extensions (for example image/*, .pdf).",
      "default": []
    },
    "maxSize": {
      "type": "number",
      "description": "Maximum bytes per file."
    },
    "multiple": {
      "type": "boolean",
      "description": "Allow several files in file drop zone; enable it when the upload accepts a batch.",
      "default": true
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable interaction with the file drop zone; use it when the action is unavailable.",
      "default": false
    },
    "children": {
      "x-kit": "node"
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
    "label"
  ]
}
```

### Events

```json
[
  {
    "name": "onFiles",
    "payload": {
      "type": "array",
      "items": {
        "x-kit-unsupported": "File is a runtime object, not a JSON object."
      }
    }
  }
]
```

## Candidates

- `file-drop-zone/disabled` — Shows disabled with FileDropZone. Use it to collect attachments or import files before application-owned upload.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onFiles.payload[]` — File is a runtime object, not a JSON object.
- `onFiles` — Event handlers are not settable props; use component events/actions with an app binding.
