# SetupChecklist

> Collapsible onboarding or setup checklist card with progress summary, next-step primary action, and linked pending-item chips.

- Status: **beta**
- Category: Feedback
- Import: `import { SetupChecklist } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/setup-checklist

Reusable onboarding or setup checklist card built on CollapsibleCard and ChecklistProgress.
Highlights the first incomplete step with a primary action button and surfaces optional
linked pending-item chips under incomplete steps.

## When to use

- Module or workspace onboarding where users complete a short ordered sequence of setup tasks.
- Operational readiness cards that surface specific unlinked records as clickable chips under an incomplete step.

## When not to use

- Inline warning banners with requirement checks inside a drawer — use Callout with Checklist.
- Editable user-owned task lists — use Checkbox or WorkItemList.

## Keyboard

- Tab — move between the collapse chevron, pending item links, and step action buttons
- Enter / Space — collapse or expand the checklist, or trigger a step action

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `steps` (required) | `readonly SetupChecklistStep[]` |  | Ordered setup steps rendered inside the card body. |
| `title` (required) | `ReactNode` |  | Visible heading rendered in the collapsible card header. |
| `collapseLabel` | `string` | `"Hide details"` | Accessible name of the toggle button while expanded. |
| `defaultExpanded` | `boolean` | `true` | Initial uncontrolled expanded state. |
| `description` | `ReactNode` |  | Optional supporting line rendered below the title. |
| `doneLabel` | `string` | `"Done"` | Badge label shown for completed steps. |
| `expandLabel` | `string` | `"Show details"` | Accessible name of the toggle button while collapsed. |
| `isExpanded` | `boolean` |  | Controlled expanded state; provide when the application owns disclosure state. |
| `maxPending` | `number` | `3` | Maximum number of pending item chips shown before collapsing into a "+N more" badge. |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | Called when the user toggles the checklist's expanded state. |
| `persistenceKey` | `string` |  | Optional key for persisting expanded state in `localStorage` under `kit:card:<key>`. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Onboarding checklist with pending chips

Shows completed steps with a Done badge, promotes the first incomplete step to primary, and caps pending chips with an overflow count.

Usage fragment · Supply the application values shown below.

```tsx
<SetupChecklist
  title="Billing setup"
  description="Complete these steps to activate automated invoicing."
  steps={[
    { id: "bank", title: "Connect bank feed", done: true },
    {
      id: "clients",
      title: "Link client accounts",
      description: "Map active workspaces to invoicing contacts.",
      done: false,
      actionLabel: "Review clients",
      href: "/clients",
      pendingLabel: "Still to link",
      pending: [
        { id: "acme", name: "Acme Corp", href: "/clients/acme" },
        { id: "northwind", name: "Northwind", href: "/clients/northwind" },
        { id: "solstice", name: "Solstice", href: "/clients/solstice" },
        { id: "harbor", name: "Harbor Labs", href: "/clients/harbor" },
      ],
    },
    { id: "schedule", title: "Schedule monthly run", done: false, actionLabel: "Configure", href: "/billing/schedule" },
  ]}
/>
```

### Interactive completion

Updates step completion via onAction and advances primary emphasis to the next incomplete step.

Usage fragment · Supply the application values shown below.

```tsx
<SetupChecklist
  title="Billing setup"
  steps={steps}
/>
```

### Collapsed by default

Starts collapsed while keeping ChecklistProgress visible in the card header.

Usage fragment · Supply the application values shown below.

```tsx
<SetupChecklist
  title="Workspace readiness"
  description="All core integrations configured."
  defaultExpanded={false}
  steps={[
    { id: "sso", title: "Enable SSO", done: true },
    { id: "domain", title: "Verify sending domain", done: true },
  ]}
/>
```

## Tokens

- `--card` — Role: raised surface tier; alias of background-raised. shadcn alias of background-raised for Card. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--success` — Role: success feedback tier. success text, icons and solid fills (AA on surfaces). (oklch(0.5 0.13 150) / dark oklch(0.79 0.13 150))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))

## Related

- [CollapsibleCard](https://kit.revido.co/components/collapsible-card.md)
- [Checklist](https://kit.revido.co/components/checklist.md)
- [ChecklistProgress](https://kit.revido.co/components/checklist-progress.md)
- [Callout](https://kit.revido.co/components/callout.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `description`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "x-kit": "node",
      "description": "Visible heading rendered in the collapsible card header."
    },
    "description": {
      "x-kit": "node",
      "description": "Optional supporting line rendered below the title."
    },
    "steps": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Stable identifier for the step."
          },
          "title": {
            "type": "string",
            "description": "Short title describing the step."
          },
          "description": {
            "type": "string",
            "description": "Optional supporting explanation rendered below the step title."
          },
          "done": {
            "type": "boolean",
            "description": "Whether the step is complete."
          },
          "actionLabel": {
            "type": "string",
            "description": "Action button label rendered when the step is incomplete."
          },
          "href": {
            "type": "string",
            "description": "Destination URL for the step action button."
          },
          "pendingLabel": {
            "type": "string",
            "description": "Quiet label shown before pending item chips."
          },
          "pending": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Stable identifier for the pending item."
                },
                "name": {
                  "type": "string",
                  "description": "Visible label shown inside the chip."
                },
                "href": {
                  "type": "string",
                  "description": "Destination URL to resolve this item."
                }
              },
              "required": [
                "id",
                "name",
                "href"
              ],
              "additionalProperties": false
            },
            "description": "Unresolved items rendered as linked chips while the step is incomplete."
          }
        },
        "required": [
          "id",
          "title",
          "done"
        ],
        "additionalProperties": false
      },
      "description": "Ordered setup steps rendered inside the card body."
    },
    "maxPending": {
      "type": "number",
      "description": "Maximum number of pending item chips shown before collapsing into a \"+N more\" badge.",
      "default": 3
    },
    "doneLabel": {
      "type": "string",
      "description": "Badge label shown for completed steps.",
      "default": "Done"
    },
    "defaultExpanded": {
      "type": "boolean",
      "description": "Initial uncontrolled expanded state.",
      "default": true
    },
    "isExpanded": {
      "type": "boolean",
      "description": "Controlled expanded state; provide when the application owns disclosure state."
    },
    "persistenceKey": {
      "type": "string",
      "description": "Optional key for persisting expanded state in `localStorage` under `kit:card:<key>`."
    },
    "expandLabel": {
      "type": "string",
      "description": "Accessible name of the toggle button while collapsed.",
      "default": "Show details"
    },
    "collapseLabel": {
      "type": "string",
      "description": "Accessible name of the toggle button while expanded.",
      "default": "Hide details"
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
    "title",
    "steps"
  ]
}
```

### Events

```json
[
  {
    "name": "onExpandedChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `setup-checklist/onboarding-checklist-with-pending-chips` — Shows completed steps with a Done badge, promotes the first incomplete step to primary, and caps pending chips with an overflow count.
- `setup-checklist/collapsed-by-default` — Starts collapsed while keeping ChecklistProgress visible in the card header.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `steps[].onAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.
