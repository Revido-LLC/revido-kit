# EmptyState

> Empty result: icon + one line + optional action for lists, boards and search.

- Status: **stable**
- Category: Feedback
- Import: `import { EmptyState } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/empty-state

Empty result: icon + one line + optional action. Use when a list, board or
search has nothing to show — never a spinner or skeleton for “no data”.

Keep the title short; compact record sections center the icon, title, optional
sentence and secondary sm action vertically. RecordSection chooses compact
for main placement and inline for rails, which stay a single muted line.
For loading use
Skeleton / TopProgressBar; for errors use an AlertDialog or inline error.

## When to use

- A list, board, filter or search returned zero items.
- A first-run surface that needs a clear next step.

## When not to use

- Loading — use Skeleton and the top progress bar.
- Errors — use an AlertDialog or an inline error, not an empty state.

## Keyboard

- Tab focuses the optional action button; Enter or Space activates it. A disabled action stays focusable so its reason can be read.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` (required) | `LucideIcon \| "bell" \| "check" \| "chevron-down" \| "chevron-left" \| "chevron-right" \| "chevron-up" \| "circle-help" \| "clipboard" \| "file-text" \| "flag" \| "fold…` |  | Leading Lucide icon in a muted circle. |
| `title` (required) | `ReactNode` |  | Short headline (one line). |
| `action` | `ReactNode` |  | Your own action in place of that button, such as a SplitButton or a MenuTrigger. Use `size="sm"` as the built-in one does. |
| `actionDisabledReason` | `string` |  | Why the action cannot be used, for assistive technology. |
| `actionLabel` | `string` |  | Label for the optional primary action. Requires `onAction`. |
| `actionVariant` | `"primary" \| "secondary" \| "outline" \| "primary-outline" \| "ghost" \| "quiet" \| "danger" \| "link"` | `"primary"` | Quiet secondary actions suit record sections; pages default to primary. |
| `density` | `EmptyStateDensity` | `"default"` | `inline` is a muted rail line without an icon; `compact` stacks a size-(--size-step-9) tile, title and button with py-4; `default` is page-sized. RecordSection chooses from placement. |
| `description` | `ReactNode` |  | One supporting sentence. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `3` | Level of the title, one under the heading it belongs to: 2 right under the h1 of a page. The `inline` density has no heading. |
| `isActionDisabled` | `boolean` | `false` | Disabled actions remain focusable so their explanation can be read. |
| `onAction` | `(() => void)` |  | Called when the action button is pressed. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### No projects yet

Name an icon from the Kit set, then say what belongs here and how to start.

Usage fragment · Supply the application values shown below.

```tsx
<EmptyState
  icon="folder-open"
  title="No projects yet"
  description="Start a project to plan its features and tasks in one place."
/>
```

### Collapsed empty default

RecordSection owns disclosure and chooses the compact body automatically; the empty state starts hidden.

Usage fragment · Supply the application values shown below.

```tsx
<RecordSection title="Bugs" count={0} addAction={{ label: "Add bug", onPress: addBug }}>{null}</RecordSection>
```

### With action

Icon + title + one sentence + primary action.

Usage fragment · Supply the application values shown below.

```tsx
<EmptyState
  icon={FolderOpen}
  title="No projects"
  description="Start a project to organise modules, features and tasks."
  actionLabel="New project"
  onAction={createProject}
/>
```

### Your own action

`action` takes the place of the built-in button. `headingLevel` puts the title one level under the heading above it; the default is 3.

Usage fragment · Supply the application values shown below.

```tsx
<EmptyState
  icon={FolderOpen}
  headingLevel={2}
  title="No projects"
  description="Start from scratch or bring your projects along."
  action={<div className="flex flex-wrap justify-center gap-2"><Button size="sm">New project</Button><Button size="sm" variant="outline">Import</Button></div>}
/>
```

### Record section with action

Main section: centered icon tile, sentence-case title and secondary sm action with tight padding.

Usage fragment · Supply the application values shown below.

```tsx
<EmptyState icon={Inbox} title="No attachments yet" density="compact" actionLabel="Add attachment" actionVariant="secondary" onAction={addAttachment} />
```

### Expanded empty rail

Rail section: one muted line without the icon tile or a duplicate add action.

Usage fragment · Supply the application values shown below.

```tsx
<EmptyState
  icon={Search}
  title="No matches"
  description="Try a different search or clear filters."
  density="inline"
/>
```

## Tokens

- `--muted` — Role: quiet inset fill tier, visible on raised cards. Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [Skeleton](https://kit.revido.co/components/skeleton.md)
- [Button](https://kit.revido.co/components/button.md)
- [Card](https://kit.revido.co/components/card.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `description`, `action`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "icon": {
      "type": "string",
      "enum": [
        "bell",
        "check",
        "chevron-down",
        "chevron-left",
        "chevron-right",
        "chevron-up",
        "circle-help",
        "clipboard",
        "file-text",
        "flag",
        "folder-kanban",
        "folder-open",
        "inbox",
        "info",
        "mail",
        "message-square",
        "minus",
        "octagon-alert",
        "pencil",
        "plus",
        "search",
        "settings",
        "sparkles",
        "trash-2",
        "user",
        "users",
        "x",
        "revido-assistant"
      ]
    },
    "title": {
      "x-kit": "node",
      "description": "Short headline (one line)."
    },
    "headingLevel": {
      "type": "number",
      "enum": [
        1,
        2,
        3,
        4,
        5,
        6
      ],
      "description": "Level of the title, one under the heading it belongs to: 2 right under the h1 of a page. The `inline` density has no heading.",
      "default": 3
    },
    "description": {
      "x-kit": "node",
      "description": "One supporting sentence."
    },
    "actionLabel": {
      "type": "string",
      "description": "Label for the optional primary action. Requires `onAction`."
    },
    "action": {
      "x-kit": "node",
      "description": "Your own action in place of that button, such as a SplitButton or a MenuTrigger. Use `size=\"sm\"` as the built-in one does."
    },
    "actionVariant": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "primary",
            "secondary",
            "outline",
            "primary-outline",
            "ghost",
            "quiet",
            "danger",
            "link"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Quiet secondary actions suit record sections; pages default to primary.",
      "default": "primary"
    },
    "isActionDisabled": {
      "type": "boolean",
      "description": "Disabled actions remain focusable so their explanation can be read.",
      "default": false
    },
    "actionDisabledReason": {
      "type": "string",
      "description": "Why the action cannot be used, for assistive technology."
    },
    "density": {
      "type": "string",
      "enum": [
        "default",
        "compact",
        "inline"
      ],
      "description": "`inline` is a muted rail line without an icon; `compact` stacks a size-(--size-step-9) tile, title and button with py-4; `default` is page-sized. RecordSection chooses from placement.",
      "default": "default"
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "icon",
    "title"
  ]
}
```

### Events

```json
[
  {
    "name": "onAction",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `empty-state/no-projects-yet` — Name an icon from the Kit set, then say what belongs here and how to start.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onAction` — Event handler; use component events/actions with an app binding.
