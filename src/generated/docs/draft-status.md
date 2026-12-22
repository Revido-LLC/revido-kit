# DraftStatus

> Quiet localized draft persistence state and retry action alongside any controlled editor.

- Status: **stable**
- Category: Feedback
- Import: `import { DraftStatus } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/draft-status

Quiet, polite autosave feedback. A failed transport never disables its editor.

## When to use

- Autosaving drafts with useDraftSync or an app-owned persistence controller.

## When not to use

- Message delivery receipts — use ChatBubble status.

## Keyboard

- The status text is announced politely. When Retry is shown, Tab reaches its button and Enter or Space retries saving.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `status` (required) | `DraftSyncStatus` |  | loading, saved, saving, offline, error or app-owned conflict. |
| `onRetry` | `(() => void)` |  | Show an accessible retry button for offline, error and conflict states. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### States

Compares the available states of DraftStatus. Use it for autosaving drafts with useDraftSync or an app-owned persistence controller.

Usage fragment · Supply the application values shown below.

```tsx
<DraftStatus status={sync.status} onRetry={sync.retry} />
```

### Dutch

Shows dutch with DraftStatus. Use it for autosaving drafts with useDraftSync or an app-owned persistence controller.

Usage fragment · Supply the application values shown below.

```tsx
<KitProvider locale="nl-NL" messages={{ "Saved": "Opgeslagen", "Saving…": "Opslaan…", "Loading draft…": "Concept laden…", "Offline · retrying": "Offline · we proberen het opnieuw", "Not saved · retry": "Niet opgeslagen · opnieuw proberen", "Retry": "Opnieuw proberen" }}>
  <DraftStatus status={sync.status} onRetry={sync.retry} />
</KitProvider>
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))

## Related

- [Editor](https://kit.revido.co/components/editor.md)
- [ChatThread](https://kit.revido.co/components/chat-thread.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "loading",
        "saved",
        "saving",
        "offline",
        "error",
        "conflict"
      ],
      "description": "loading, saved, saving, offline, error or app-owned conflict."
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
    "status"
  ]
}
```

### Events

```json
[
  {
    "name": "onRetry",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `draft-status/dutch` — Shows dutch with DraftStatus. Use it for autosaving drafts with useDraftSync or an app-owned persistence controller.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
