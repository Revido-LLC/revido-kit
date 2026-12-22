# Callout

> Inline contextual feedback: set tone, optional title, and description or children. Place follow-up controls in actions; nest Checklist with items for completion requirements.

- Status: **stable**
- Category: Feedback
- Import: `import { Callout, Checklist, ChecklistProgress } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/callout

Inline context, feedback or a recoverable problem within a region.
Use Checklist for readiness, Toaster for transient feedback and AlertDialog
when an explicit decision must interrupt the flow.

## When to use

- Explain a recoverable issue or contextual status in a page or record drawer.
- A one-line page notice with actions (impersonation, maintenance, read-only mode): layout="banner".
- Explain completion requirements with Checklist items and actions; bind onDismiss when the message can be cleared.

## When not to use

- Transient feedback: use Toaster.
- An interrupting confirmation: use AlertDialog.
- User-owned toggles: use Checkbox instead of Checklist.

## Keyboard

- Tab — focus actions and dismiss.
- Enter / Space — toggle details, done groups and actions; Enter — follow links.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `actions` | `ReactNode` |  | Kit Buttons, ordered secondary first and primary last. |
| `collapseLabel` | `string` | `"Hide details"` | Accessible name of the disclosure button while the details are shown (it collapses them). Pass a translation for non-English UIs. |
| `collapsible` | `boolean` |  | Collapse long supporting content into a single header. |
| `defaultExpanded` | `boolean` |  | Initial uncontrolled expanded for the callout; use it when the application does not control subsequent changes. |
| `density` | `"default" \| "compact"` |  | Row spacing for the callout; use compact in dense lists and default or comfortable where space allows. |
| `description` | `ReactNode` |  | Supporting description below the callout title; provide it when the title needs context. |
| `dismissLabel` | `string` | `"Dismiss message"` | Accessible name of the dismiss button. Pass a translation for non-English UIs. |
| `expandLabel` | `string` | `"Show details"` | Accessible name of the disclosure button while the details are hidden (it expands them). Pass a translation for non-English UIs. |
| `icon` | `LucideIcon` |  | Override the tone's glyph, or pass null for a quiet message. |
| `isExpanded` | `boolean` |  | Controlled expanded for the callout; provide it when the application owns this state. |
| `layout` | `CalloutLayout` | `"stack"` | `stack` (default): the title takes the free width and the details sit below the whole header. `banner`: one centred row for page-level notices: icon, title and summary together at the start, actions and the details/dismiss buttons grouped at the end, details aligned with the title. |
| `onDismiss` | `(() => void)` |  | Handle dismiss from the callout; provide it when the application needs to respond to that interaction. |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | Receive expanded changes from the callout; use it to synchronize controlled state. |
| `persistenceKey` | `string` |  | Viewer-scoped key supplied by the app; storage denial never blocks disclosure. |
| `summary` | `ReactNode \| ((state: { isExpanded: boolean; setExpanded: (expanded: boolean) => void; }) => ReactNode)` |  | Header content beside the title: progress, compact chips, or other concise context. |
| `title` | `ReactNode` |  | Visible title of the callout; provide it when the item needs a named heading. |
| `tone` | `CalloutTone` |  | Semantic colour treatment for the callout; choose it to convey status or action intent. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Tones

Compares the semantic tones of Callout. Use it to explain a recoverable issue or contextual status in a page or record drawer.

Usage fragment · Supply the application values shown below.

```tsx
<Callout tone="warning" title="Requirements missing">Complete the handoff to continue.</Callout>
```

### Without title · compact

Shows without title · compact with Callout. Use it to explain a recoverable issue or contextual status in a page or record drawer.

Usage fragment · Supply the application values shown below.

```tsx
<Callout tone="success" density="compact" description="Preview link saved." />
```

### Actions and dismiss

Shows actions and dismiss with Callout. Use it to explain a recoverable issue or contextual status in a page or record drawer.

Usage fragment · Supply the application values shown below.

```tsx
<Callout tone="info" title="Preview available" onDismiss={dismiss} actions={<Button href={previewUrl}>Open preview</Button>}>Review the latest changes.</Callout>
```

### Title only · even padding

A callout with no controls pads its text equally on all four sides; a description sits a small gap under the title. Controls (actions, toggle, dismiss, summary) bring back the control-height row so the text lines up with them.

Usage fragment · Supply the application values shown below.

```tsx
<Callout tone="info" title="We plan this shipment with the carrier." />
```

### Long title in a narrow container

Titles wrap rather than truncate. Below the sm container width the actions move to their own line under the title, primary last.

Usage fragment · Supply the application values shown below.

```tsx
<Callout tone="warning" density="compact" title="Classify this report as a bug or new scope before it is assigned to the team" actions={<><Button variant="secondary" size="sm">Not now</Button><Button size="sm">Review</Button></>} />
```

### Narrow container with every control

Actions, details toggle and dismiss stay in one group in reading order; below the sm container width the group takes its own line under the title.

Usage fragment · Supply the application values shown below.

```tsx
<Callout tone="warning" density="compact" collapsible onDismiss={dismiss} title="Classify this report as a bug or new scope before it is assigned to the team" actions={<><Button variant="secondary" size="sm">Not now</Button><Button size="sm">Review</Button></>}>Bugs go to the repair queue.</Callout>
```

### Banner layout

A one-line page notice: icon, title and summary badge together at the start, actions and the details toggle grouped at the end, all vertically centred. Expanded details align with the title. In a narrow container the controls wrap below.

Usage fragment · Supply the application values shown below.

```tsx
<Callout layout="banner" tone="warning" density="compact" collapsible title="You are viewing the portal as Petra de Vries" summary={<Badge size="sm">View only</Badge>} description="Changes are blocked until you allow them." actions={<><Button variant="outline" size="sm">Allow changes</Button><Button size="sm">Back to customers</Button></>} />
```

### Transition requirements · collapsed

Shows the collapsed requirement summary for a transition. Use it when a compact callout should preserve access to the full checklist.

Usage fragment · Supply the application values shown below.

```tsx
<Callout tone="warning" collapsible defaultExpanded={false} title="Ready for QA Review — 2 to go" summary={<ChecklistProgress {...getChecklistSummary(requirements)} />}>
  <Checklist items={requirements} grouped />
</Callout>
```

### Transition requirements · expanded

Shows the full requirements checklist for a transition. Use it when reviewers need to inspect each missing or completed item.

Usage fragment · Supply the application values shown below.

```tsx
<Callout tone="warning" collapsible defaultExpanded={true} title="Ready for QA Review — 2 to go" summary={<ChecklistProgress {...getChecklistSummary(requirements)} />}>
  <Checklist items={requirements} grouped />
</Callout>
```

### Checklist before launch

Show what is done and what is missing, and give each open item an href to the place where it gets fixed.

Usage fragment · Supply the application values shown below.

```tsx
<Checklist
  items={[
    { id: "criteria", label: "Acceptance criteria", state: "done" },
    { id: "review", label: "Client review", state: "done" },
    { id: "preview", label: "Preview link", state: "missing", href: "/preview" },
  ]}
/>
```

### Launch readiness count

Show how many requirements are met when the full list does not fit; getChecklistSummary(items) returns both numbers.

Usage fragment · Supply the application values shown below.

```tsx
<ChecklistProgress done={2} total={3} />
```

## Tokens

- `--background-canvas` — App shell behind the inset panel: sidebar and outer frame. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--info-subtle` — Soft info tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.15 245 / 10%) / dark oklch(0.65 0.15 245 / 18%))
- `--success-subtle` — Soft success tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.15 150 / 10%) / dark oklch(0.65 0.15 150 / 18%))
- `--warning-subtle` — Soft warning tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.13 70 / 10%) / dark oklch(0.65 0.1408 70 / 18%))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.6 0.15 27 / 10%) / dark oklch(0.65 0.15 27 / 18%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-card` — Cards and panels. (0.5rem)

## Related

- [Button](https://kit.revido.co/components/button.md)
- [RecordDrawer](https://kit.revido.co/components/record-drawer.md)
- [AlertDialog](https://kit.revido.co/components/alert-dialog.md)
- [Toaster](https://kit.revido.co/components/toaster.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `description`, `actions`, `summary`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "tone": {
      "type": "string",
      "enum": [
        "neutral",
        "info",
        "success",
        "warning",
        "danger"
      ],
      "description": "Semantic colour treatment for the callout; choose it to convey status or action intent."
    },
    "icon": {
      "anyOf": [
        {
          "$ref": "#/definitions/shared1"
        },
        {
          "type": "null"
        }
      ],
      "description": "Override the tone's glyph, or pass null for a quiet message."
    },
    "title": {
      "x-kit": "node",
      "description": "Visible title of the callout; provide it when the item needs a named heading."
    },
    "description": {
      "x-kit": "node",
      "description": "Supporting description below the callout title; provide it when the title needs context."
    },
    "actions": {
      "x-kit": "node",
      "description": "Kit Buttons, ordered secondary first and primary last."
    },
    "dismissLabel": {
      "type": "string",
      "description": "Accessible name of the dismiss button. Pass a translation for non-English UIs.",
      "default": "Dismiss message"
    },
    "collapsible": {
      "type": "boolean",
      "description": "Collapse long supporting content into a single header."
    },
    "expandLabel": {
      "type": "string",
      "description": "Accessible name of the disclosure button while the details are hidden (it expands them). Pass a translation for non-English UIs.",
      "default": "Show details"
    },
    "collapseLabel": {
      "type": "string",
      "description": "Accessible name of the disclosure button while the details are shown (it collapses them). Pass a translation for non-English UIs.",
      "default": "Hide details"
    },
    "defaultExpanded": {
      "type": "boolean",
      "description": "Initial uncontrolled expanded for the callout; use it when the application does not control subsequent changes."
    },
    "isExpanded": {
      "type": "boolean",
      "description": "Controlled expanded for the callout; provide it when the application owns this state."
    },
    "persistenceKey": {
      "type": "string",
      "description": "Viewer-scoped key supplied by the app; storage denial never blocks disclosure."
    },
    "summary": {
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "$ref": "#/definitions/shared1"
        }
      ],
      "description": "Header content beside the title: progress, compact chips, or other concise context."
    },
    "density": {
      "type": "string",
      "enum": [
        "default",
        "compact"
      ],
      "description": "Row spacing for the callout; use compact in dense lists and default or comfortable where space allows."
    },
    "layout": {
      "type": "string",
      "enum": [
        "stack",
        "banner"
      ],
      "description": "`stack` (default): the title takes the free width and the details sit below the whole header.\n`banner`: one centred row for page-level notices: icon, title and summary together at the start,\nactions and the details/dismiss buttons grouped at the end, details aligned with the title.",
      "default": "stack"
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
  "definitions": {
    "shared1": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
    }
  }
}
```

### Events

```json
[
  {
    "name": "onDismiss",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onExpandedChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `callout/tones` — Compares the semantic tones of Callout. Use it to explain a recoverable issue or contextual status in a page or record drawer.
- `callout/without-title-compact` — Shows without title · compact with Callout. Use it to explain a recoverable issue or contextual status in a page or record drawer.
- `callout/title-only-even-padding` — A callout with no controls pads its text equally on all four sides; a description sits a small gap under the title. Controls (actions, toggle, dismiss, summary) bring back the control-height row so the text lines up with them.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `icon` — Function/render prop requires application code; it is not a literal or binding.
- `onDismiss` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `summary` — Function/render prop requires application code; it is not a literal or binding.
