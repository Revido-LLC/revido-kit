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
| `actions` | `ReactNode` |  | Kit Buttons, ordered secondary first and primary last. They sit at the end of the row, and below the text in a narrow callout. |
| `collapseLabel` | `string` | `"Hide details"` | Accessible name of the disclosure button while the details are shown (it collapses them). Pass a translation for non-English UIs. |
| `collapsible` | `boolean` |  | Collapse long supporting content into a single header. |
| `defaultExpanded` | `boolean` |  | Starts expanded, when uncontrolled. |
| `density` | `"default" \| "compact"` |  | Row spacing for the callout; use compact in dense lists and default or comfortable where space allows. |
| `description` | `ReactNode` |  | Text below the title. |
| `dismissLabel` | `string` | `"Dismiss message"` | Accessible name of the dismiss button. Pass a translation for non-English UIs. |
| `expandLabel` | `string` | `"Show details"` | Accessible name of the disclosure button while the details are hidden (it expands them). Pass a translation for non-English UIs. |
| `icon` | `LucideIcon` |  | Override the tone's glyph, or pass null for a quiet message. |
| `isExpanded` | `boolean` |  | Expanded state, when the app controls it. |
| `layout` | `CalloutLayout` | `"stack"` | `stack` (default): a message within a region; the title takes the free width. `banner`: a page-level notice: title and summary together at the start and less room above and below. In both, text and actions line up with the title and the details/dismiss buttons stay at the end of its line. |
| `onDismiss` | `(() => void)` |  | Shows a close button; called when it is pressed. |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | Called when it expands or collapses. |
| `persistenceKey` | `string` |  | Viewer-scoped key supplied by the app; storage denial never blocks disclosure. |
| `summary` | `ReactNode \| ((state: { isExpanded: boolean; setExpanded: (expanded: boolean) => void; }) => ReactNode)` |  | Header content beside the title: progress, compact chips, or other concise context. |
| `title` | `ReactNode` |  | Heading of the callout. |
| `tone` | `CalloutTone` |  | Colour and icon by meaning. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Tones

The tone colours the icon tile; the message itself is the same raised Card in every tone, so it reads like the rest of the page.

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

The same padding on all four sides. One line of text stands in the middle of the icon; a title with a description starts at its top.

Usage fragment · Supply the application values shown below.

```tsx
<Callout tone="info" title="We plan this shipment with the carrier." />
```

### Long title in a narrow container

Titles wrap rather than truncate. Where the actions do not fit beside the message they take a line of their own, primary last.

Usage fragment · Supply the application values shown below.

```tsx
<Callout tone="warning" density="compact" title="Classify this report as a bug or new scope before it is assigned to the team" actions={<><Button variant="outline" size="sm">Not now</Button><Button size="sm">Review</Button></>} />
```

### Narrow container with every control

The details toggle and the close button stay at the end of the title line; the actions get a full line below the message.

Usage fragment · Supply the application values shown below.

```tsx
<Callout tone="warning" density="compact" collapsible onDismiss={dismiss} title="Classify this report as a bug or new scope before it is assigned to the team" actions={<><Button variant="outline" size="sm">Not now</Button><Button size="sm">Review</Button></>}>Bugs go to the repair queue.</Callout>
```

### Banner layout

A one-line page notice: icon, title and summary badge together at the start, actions and the details toggle at the end of the same line. Expanded details align with the title. In a narrow container the actions wrap below.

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

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--shadow-card` — Card elevation, scaled by the theme's shadow.card. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark 0 0 #0000)
- `--info-subtle` — Soft info tint for badges, callouts and the soft-tint chip. (oklch(0.7 0.15 245 / 12%) / dark oklch(0.65 0.15 245 / 18%))
- `--success-subtle` — Soft success tint for badges, callouts and the soft-tint chip. (oklch(0.74 0.15 150 / 12%) / dark oklch(0.65 0.15 150 / 18%))
- `--warning-subtle` — Soft warning tint for badges, callouts and the soft-tint chip. (oklch(0.82 0.15 80 / 16%) / dark oklch(0.65 0.1346 80 / 18%))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.68 0.15 27 / 12%) / dark oklch(0.65 0.15 27 / 18%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-card` — Cards and panels. (0.75rem)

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
      "description": "Colour and icon by meaning."
    },
    "icon": {
      "anyOf": [
        {
          "x-kit-unsupported": "Function or render prop; needs app code."
        },
        {
          "type": "null"
        }
      ],
      "description": "Override the tone's glyph, or pass null for a quiet message."
    },
    "title": {
      "x-kit": "node",
      "description": "Heading of the callout."
    },
    "description": {
      "x-kit": "node",
      "description": "Text below the title."
    },
    "actions": {
      "x-kit": "node",
      "description": "Kit Buttons, ordered secondary first and primary last. They sit at the end of the row, and below the text in a narrow callout."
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
      "description": "Starts expanded, when uncontrolled."
    },
    "isExpanded": {
      "type": "boolean",
      "description": "Expanded state, when the app controls it."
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
          "x-kit-unsupported": "Function or render prop; needs app code."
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
      "description": "`stack` (default): a message within a region; the title takes the free width.\n`banner`: a page-level notice: title and summary together at the start and less room above and below.\nIn both, text and actions line up with the title and the details/dismiss buttons stay at the end of its line.",
      "default": "stack"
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
  "x-kit-aria": true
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

- `callout/tones` — The tone colours the icon tile; the message itself is the same raised Card in every tone, so it reads like the rest of the page.
- `callout/without-title-compact` — Shows without title · compact with Callout. Use it to explain a recoverable issue or contextual status in a page or record drawer.
- `callout/title-only-even-padding` — The same padding on all four sides. One line of text stands in the middle of the icon; a title with a description starts at its top.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `icon` — Function or render prop; needs app code.
- `onDismiss` — Event handler; use component events/actions with an app binding.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.
- `summary` — Function or render prop; needs app code.
