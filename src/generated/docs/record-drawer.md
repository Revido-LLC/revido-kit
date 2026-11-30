# RecordDrawer

> Non-modal record inspector. Control isOpen/onOpenChange; provide recordType and title. The drawer owns one rail label track, section widths, dividers and compact rows.

- Status: **stable**
- Category: Overlays
- Import: `import { RecordDrawer, RecordPropertyBarEnd, RecordSection, RecordDecisionBar, RecordFooter, RecordCommentStream, CommentVisibilityBadge, usePendingEdits, useRecordPendingEdits } from "@revido/kit";`
- Live docs: /design/components/record-drawer

Non-modal record layout on Peek. Without identity the title shares the toolbar;
with a breadcrumb or record ID it occupies a separate row above the content.
Below 44rem the main column precedes the rail. Wider containers align their
tops and scroll independently; propertyBar belongs inside the main column.
Never repeat the ID (breadcrumb owns it) or any property shown in the properties bar.
Put unique metadata in propertyBar or rail. Use Sheet for unrelated modal forms.

## When to use

- Description and content sections precede comments; the comment stream precedes its composer. Supply recordId to copy a link beside the current breadcrumb with toast feedback.
- Without breadcrumb or recordId, the title shares the toolbar with Expand and Close. A string title truncates; a custom title can supply its own icon and name.
- Property chips and progress wrap inline at the main column’s top. The canvas rail starts on that same line and scrolls independently.
- Place RecordSection directly or through a wrapper or Fragment. Drawer placement is inferred, and nested RecordSection is the one indented level. The drawer owns section edges and dividers.
- Use PropertyField isEmpty for app-supplied empty date or credential triggers, PropertyValue isEmpty for read-only placeholders, and StatGroup layout=rows for metrics. A Switch inside PropertyField uses the same label track.
- Inspect and edit a work item while keeping the list or board usable.
- Use mode=create for a new record and supply its title editor and footer action; register pending edits so navigation waits for saves.

## When not to use

- Full-width property bands or pushing progress to the far edge — keep summaries inline after chips.
- Rail values without PropertyField rows, uppercase labels or bordered chips.
- Never repeat the ID (breadcrumb owns it) or any property shown in the properties bar.
- Unrelated modal forms: use Sheet.
- Long documents without record properties: use a document page.

## Keyboard

- J / K or ↓ / ↑ — next / previous record, after saving edits.
- Enter or ⌘Enter — expand; Escape — collapse, then close.
- Tab — properties and actions; editing fields keep their own keys.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content rendered inside the record drawer; provide it when composing its body or slots. |
| `isOpen` (required) | `boolean` |  | Controlled open for the record drawer; provide it when the application owns this state. |
| `onOpenChange` (required) | `(open: boolean) => void` |  | Receive open changes from the record drawer; use it to synchronize controlled state. |
| `recordType` (required) | `string` |  | Human-readable record type shown in the header and announcements; set it for the opened record. |
| `title` (required) | `ReactNode` |  | Record title shown in the drawer header; set it for every opened record. |
| `actions` | `RecordAction[]` |  | Header actions for this record; provide them when users can operate on the open record. |
| `aria-label` | `string` |  | Accessible name for the record drawer; provide it when the control needs a clear label. |
| `banner` | `ReactNode` |  | Optional full-width status or warning above the record content; use it for record-level context. |
| `breadcrumb` | `ReactNode` |  | Parent trail ending in the record ID. The breadcrumb owns identity. |
| `comments` | `ReactNode` |  | Chronological activity after the content sections; the composer follows the newest entry. |
| `dismissOnOutsidePress` | `boolean` | `true` | Pressing outside the drawer closes it, like Escape and the close button: through the same leave guard, so unsaved `useRecordEdits` changes still ask "Discard changes?" first. Set `false` for a drawer that holds other unsaved work. See `Peek` for what does not count as outside. |
| `embedded` | `boolean` | `false` | Render inside an existing overlay; the host owns focus, scrolling and keyboard events. |
| `expanded` | `boolean` |  | Whether record drawer uses its expanded layout; set it from the owning expansion state. |
| `footer` | `ReactNode` |  | Actions or summary below the record content; use it when the drawer needs a persistent footer. |
| `mode` | `"view" \| "create"` | `"view"` | View or create mode of record drawer; set it to match the record workflow. |
| `navigation` | `RecordNavigation` |  | Previous and next record controls; provide them when the drawer sits in a result set. |
| `onBack` | `(() => void)` |  | Handle back from the record drawer; provide it when the application needs to respond to that interaction. |
| `onExitComplete` | `(() => void)` |  | Forwarded to Peek — keep the drawer mounted until this fires so close can slide out. |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | Receive expanded changes from the record drawer; use it to synchronize controlled state. |
| `onInteractOutside` | `((event: PeekInteractOutsideEvent) => void)` |  | Called before an outside press closes the drawer; `event.preventDefault()` keeps it open (dirty custom form, confirm step). |
| `propertyBar` | `ReactNode` |  | Compact, wrapping chips at the top of the main column; progress stays inline. |
| `rail` | `ReactNode` |  | Independently scrolling canvas rail aligned with the main column below the header. |
| `recordId` | `{ label: string; copyValue: string; }` |  | Current breadcrumb identity and link. Relative links resolve in the browser; feedback names the display ID. |
| `size` | `"record" \| "md" \| "sm"` | `"record"` | Control size for the record drawer; choose a compact size in dense layouts or a larger size for touch targets. |

## Examples

### A complete feature

Property bar, description and content sections, then one chronological comment and event stream with its composer last. A quiet property rail scrolls alongside the main column.

Usage fragment · Supply the application values shown below.

```tsx
<RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="feature" title={<EditableTitle value={title} onChange={setTitle} />} recordId={{ label: "ACME-13", copyValue: "/projects/acme?feature=ACME-13" }} propertyBar={properties} comments={comments} rail={rail}>
  <RecordSection title="Tasks" count={3}>{tasks}</RecordSection>
</RecordDrawer>
```

### Aligned rail contract

Sections, a nested subsection, empty values, date and switch rows, and stat rows share one drawer-owned rail.

Usage fragment · Supply the application values shown below.

```tsx
<RecordDrawer rail={<>
  <RecordSection title="Properties"><PropertyGrid>
    <PropertyField label="Owner"><PropertySelect label="Owner" value={owner} onChange={setOwner} options={people} placeholder="Unassigned" /></PropertyField>
    <PropertyField label="Milestone"><PropertyValue isEmpty>No milestone</PropertyValue></PropertyField>
    <PropertyField label="Dates"><DatePicker aria-label="Dates" variant="ghost" /></PropertyField>
    <PropertyField label="Public"><Switch aria-label="Public" isSelected={isPublic} onChange={setPublic} /></PropertyField>
  </PropertyGrid></RecordSection>
  <RecordSection title="Tracking"><StatGroup layout="rows" items={stats} />
    <RecordSection title="Review">{review}</RecordSection>
  </RecordSection>
</>} {...recordProps}>{content}</RecordDrawer>
```

### Create a feature

The title receives focus. The footer places its reason beside the actions at wider widths and above them on narrow screens.

Usage fragment · Supply the application values shown below.

```tsx
<RecordDrawer isOpen={open} onOpenChange={setOpen} mode="create" recordType="feature" title={<EditableTitle mode="input" value={title} onChange={setTitle} />} footer={<RecordFooter primary={{ label: "Create feature", onPress: create, isDisabled: !title.trim(), disabledReason: "Give the feature a title." }} cancel={{ onPress: close }} />}>{description}</RecordDrawer>
```

### Compact peek

Rail groups stack beneath the main column; with a breadcrumb, the title keeps two lines instead of truncating early.

Usage fragment · Supply the application values shown below.

```tsx
<RecordDrawer size="sm" isOpen={open} onOpenChange={setOpen} recordType="feature" title={title} rail={rail}>{description}</RecordDrawer>
```

### Shared with a client

Shared discussion and project context, with internal comments and team actions omitted.

Usage fragment · Supply the application values shown below.

```tsx
<RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="feature" title={<EditableTitle disabled value={title} onChange={setTitle} />} comments={sharedComments} propertyBar={readOnlyProperties} rail={rail}>{description}</RecordDrawer>
```

### Decision with checklist

Callout feedback and explicit readiness share the drawer banner gutter.

Usage fragment · Supply the application values shown below.

```tsx
<RecordDrawer banner={<RecordDecisionBar tone="warning" message="Finish the handoff before QA review." checklist={requirements} primary={submitForQa} />} … />
```

### Comment visibility

One warning-tinted lock badge. Authors pass onPress to toggle a root comment; inherited replies remain static with the same size and tone.

Usage fragment · Supply the application values shown below.

```tsx
<CommentVisibilityBadge isInternal />
<CommentVisibilityBadge isInternal inherited />
```

### Literal anatomy

Static component anatomy; bind events in the consuming app.

Usage fragment · Supply the application values shown below.

```tsx
<RecordDrawer isOpen={false} recordType="draft" title="Draft proposal"><RecordSection title="Details">Ready for review.</RecordSection><RecordPropertyBarEnd>3 points</RecordPropertyBarEnd><RecordDecisionBar tone="info" message="Ready for review" /><RecordCommentStream items={[]} composer="Write a comment" /><RecordFooter primary={{ label: "Save" }} /></RecordDrawer>
```

### Literal title

A title value; bind changes in the consuming app.

Usage fragment · Supply the application values shown below.

```tsx
<EditableTitle value="Draft proposal" />
```

## Tokens

- `--record-drawer-width` — Record peek with a main column and property rail. (clamp(560px, 62vw, 880px))
- `--record-drawer-width-md` — Medium record peek with stacked properties. (clamp(420px, 48vw, 640px))
- `--record-drawer-width-sm` — Compact record peek; constrained to the viewport. (clamp(320px, 38vw, 480px))
- `--background-canvas` — App shell behind the inset panel: sidebar and outer frame. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [Peek](/design/components/peek.md)
- [EditableTitle](/design/components/editable-title.md)
- [PropertySelect](/design/components/property-select.md)
- [Disclosure](/design/components/disclosure.md)
- [ProgressPill](/design/components/progress-pill.md)

## Agent readiness

- Readiness: **agent-actionable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `breadcrumb`, `title`, `banner`, `propertyBar`, `comments`, `children`, `rail`, `footer`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "isOpen": {
      "type": "boolean",
      "description": "Controlled open for the record drawer; provide it when the application owns this state."
    },
    "embedded": {
      "type": "boolean",
      "description": "Render inside an existing overlay; the host owns focus, scrolling and keyboard events.",
      "default": false
    },
    "recordType": {
      "type": "string",
      "description": "Human-readable record type shown in the header and announcements; set it for the opened record."
    },
    "size": {
      "type": "string",
      "enum": [
        "record",
        "md",
        "sm"
      ],
      "description": "Control size for the record drawer; choose a compact size in dense layouts or a larger size for touch targets.",
      "default": "record"
    },
    "mode": {
      "type": "string",
      "enum": [
        "view",
        "create"
      ],
      "description": "View or create mode of record drawer; set it to match the record workflow.",
      "default": "view"
    },
    "breadcrumb": {
      "x-kit": "node",
      "description": "Parent trail ending in the record ID. The breadcrumb owns identity."
    },
    "recordId": {
      "type": "object",
      "properties": {
        "label": {
          "type": "string"
        },
        "copyValue": {
          "type": "string"
        }
      },
      "required": [
        "label",
        "copyValue"
      ],
      "additionalProperties": false,
      "description": "Current breadcrumb identity and link. Relative links resolve in the browser; feedback names the display ID."
    },
    "title": {
      "x-kit": "node",
      "description": "Record title shown in the drawer header; set it for every opened record."
    },
    "actions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "label": {
            "type": "string"
          },
          "icon": {
            "x-kit": "node"
          },
          "shortcut": {
            "type": "string"
          },
          "tone": {
            "type": "string",
            "enum": [
              "default",
              "danger"
            ]
          },
          "isDisabled": {
            "type": "boolean"
          },
          "disabledReason": {
            "type": "string"
          },
          "isHidden": {
            "type": "boolean"
          },
          "placement": {
            "type": "string",
            "enum": [
              "header",
              "menu"
            ],
            "description": "`menu` keeps a secondary action in ⋯ at every width. By default the first two actions show as icons."
          }
        },
        "required": [
          "id",
          "label",
          "icon"
        ],
        "additionalProperties": false
      },
      "description": "Header actions for this record; provide them when users can operate on the open record."
    },
    "navigation": {
      "type": "object",
      "properties": {
        "index": {
          "type": "number"
        },
        "total": {
          "type": "number"
        }
      },
      "required": [
        "index",
        "total"
      ],
      "additionalProperties": false,
      "description": "Previous and next record controls; provide them when the drawer sits in a result set."
    },
    "expanded": {
      "type": "boolean",
      "description": "Whether record drawer uses its expanded layout; set it from the owning expansion state."
    },
    "banner": {
      "x-kit": "node",
      "description": "Optional full-width status or warning above the record content; use it for record-level context."
    },
    "propertyBar": {
      "x-kit": "node",
      "description": "Compact, wrapping chips at the top of the main column; progress stays inline."
    },
    "comments": {
      "x-kit": "node",
      "description": "Chronological activity after the content sections; the composer follows the newest entry."
    },
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the record drawer; provide it when composing its body or slots."
    },
    "rail": {
      "x-kit": "node",
      "description": "Independently scrolling canvas rail aligned with the main column below the header."
    },
    "footer": {
      "x-kit": "node",
      "description": "Actions or summary below the record content; use it when the drawer needs a persistent footer."
    },
    "dismissOnOutsidePress": {
      "type": "boolean",
      "description": "Pressing outside the drawer closes it, like Escape and the close button: through the same leave guard, so unsaved\n`useRecordEdits` changes still ask \"Discard changes?\" first. Set `false` for a drawer that holds other unsaved work.\nSee `Peek` for what does not count as outside.",
      "default": true
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "isOpen",
    "recordType",
    "title",
    "children"
  ]
}
```

### Events

```json
[
  {
    "name": "onExitComplete",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  },
  {
    "name": "onBack",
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
  },
  {
    "name": "onInteractOutside",
    "payload": {
      "type": "object",
      "properties": {
        "target": {
          "x-kit-unsupported": "Element is a runtime object, not a JSON object.",
          "description": "The element that was pressed outside the panel."
        },
        "pointerType": {
          "type": "string",
          "description": "`mouse`, `touch` or `pen`."
        },
        "originalEvent": {
          "x-kit-unsupported": "PointerEvent contains browser objects; bind the event in the app.",
          "description": "The pointer-up that completed the press."
        },
        "defaultPrevented": {
          "type": "boolean"
        },
        "preventDefault": {
          "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
          "description": "Keep the panel open: for unsaved edits, a confirm-discard step, or a control that switches records."
        }
      },
      "required": [
        "target",
        "pointerType",
        "originalEvent",
        "defaultPrevented",
        "preventDefault"
      ],
      "additionalProperties": false
    }
  }
]
```

### Agent actions

```json
[
  {
    "name": "recordDrawer.open",
    "args": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    },
    "kind": "view",
    "risk": "low",
    "reversible": true,
    "describe": "Open the mounted record drawer. Opening a record is local navigation and does not save data."
  },
  {
    "name": "recordDrawer.navigate",
    "args": {
      "type": "object",
      "properties": {
        "direction": {
          "type": "string",
          "enum": [
            "previous",
            "next"
          ]
        }
      },
      "required": [
        "direction"
      ],
      "additionalProperties": false
    },
    "kind": "view",
    "risk": "low",
    "reversible": true,
    "describe": "Navigate to the previous or next record in the mounted drawer. Its pending edit guard must finish before navigation."
  },
  {
    "name": "recordDrawer.close",
    "args": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    },
    "kind": "view",
    "risk": "low",
    "reversible": true,
    "describe": "Close the mounted record drawer after its pending edit guard finishes. Unsaved drafts remain if leaving is blocked."
  }
]
```

Commands validate shape only. The app authorizes and persists them; destructive actions always require a person.

## Candidates

- `record-drawer/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `onExitComplete` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `actions[].onAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `navigation.onPrevious` — Event handlers are not settable props; use component events/actions with an app binding.
- `navigation.onNext` — Event handlers are not settable props; use component events/actions with an app binding.
- `onBack` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onInteractOutside.payload.target` — Element is a runtime object, not a JSON object.
- `onInteractOutside.payload.originalEvent` — PointerEvent contains browser objects; bind the event in the app.
- `onInteractOutside.payload.preventDefault` — Function/render prop requires application code; it is not a literal or binding.
- `onInteractOutside` — Event handlers are not settable props; use component events/actions with an app binding.
