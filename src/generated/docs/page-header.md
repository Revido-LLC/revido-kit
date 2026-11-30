# PageHeader

> Page title, accessory and actions registered in the shell bar; the overflow draft keeps one menu at every width.

- Status: **beta**
- Category: Layout
- Import: `import { PageHeader } from "@revido/kit";`
- Live docs: /design/components/page-header

Declares the page: its title, count and page actions.

Inside a `PageProvider` + `PageBar` shell it renders nothing of its own: the
title becomes the bar's h1; from `md` the actions are labelled buttons on the
right of the bar (secondary first, primary last); below `md` the primary
action becomes a "+" after app controls and the secondary ones join the far-end ⋯ menu —
no extra row. Only custom `children` actions still take a row below `md`.
The innermost PageHeader wins (a layout's header under a page's header).

Without a PageProvider (simple apps, client portals) it renders a classic
header: h1 + count on the left, actions on the right.

## When to use

- A page needs its title and actions in the shared PageBar.
- Use overflowActions for actions that belong in one menu at every width.

## When not to use

- A second body heading that repeats the bar title.
- View switches and filters; put those in ViewToolbar.

## Keyboard

- Tab through the bar after the sidebar trigger, then the accessory and actions.
- Enter or Space opens the single overflow menu; Escape returns to its trigger.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `string` |  | The page title. Inside a `PageBar` it becomes the bar's h1 (last breadcrumb). |
| `accessory` | `ReactNode` |  | Small extra after the title (status badge, star). Keep it short. |
| `accessoryPlacement` | `"below" \| "inline"` | `"below"` | Keep the title and accessory on one row at every width; the title truncates. |
| `ancestors` | `{ label: string; href?: string; }[]` |  | The trail before the title when the route can't name it (folders, parent records): replaces the PageBar's route-derived ancestors. |
| `children` | `ReactNode` |  | Custom page actions that can't be a `PageAction` (a dropdown trigger). Prefer `primaryAction` / `secondaryActions`: custom actions need their own row below `md`. View switches and filters belong in the `ViewToolbar`. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `count` | `number` |  | Item count of a list page — the standard count badge after the title. Never repeat it in the body. |
| `description` | `ReactNode` |  | One line under the title. Standalone, it sits under the h1. Inside a `PageProvider` + `PageBar` shell the bar keeps one compact row, so the line renders at the top of the page body, directly under the bar's title (`data-slot="page-description"`), at every width. |
| `isLoading` | `boolean` | `false` | The page's data is still loading: the title (the PageBar's title inside a shell) shows a skeleton and is announced as loading; count, accessory and description wait for the data. Actions stay. `title=""` is fine meanwhile. |
| `overflowActions` | `PageAction[]` | `[]` | Actions kept inside one ⋯ menu at every width. |
| `overflowMenuLeading` | `ReactNode` |  | Menu items before structured actions in the same ⋯, for example ConversationOutlineMenu. |
| `primaryAction` | `PageAction` |  | The page's main action ("New deal"). A labelled button on the right of the bar from `md` (where the sidebar shows); below `md` a "+" icon button after app controls (tooltip and accessible name = label). Never an extra row. |
| `secondaryActions` | `PageAction[]` | `[]` | Other page actions ("Export", "Automations"): buttons from `secondaryActionsFrom`, otherwise in the far-end ⋯ menu. |
| `secondaryActionsFrom` | `"md" \| "lg"` | `"md"` | Width at which secondary actions become labelled buttons. |

## Examples

### Save states

Saved, saving, not saved yet and save failed with Retry. Resize the preview to 320 or 375 to inspect default title stacking and the far-right ⋯.

Usage fragment · Supply the application values shown below.

```tsx
<PageHeader title={title} accessory={<>{audienceBadge}{context}{saveState}</>} secondaryActionsFrom="lg" secondaryActions={[{ label: "Sources", onPress: openSources }]} overflowActions={[{ label: "Export", onPress: exportChat }]} />
```

### Audience states

Only you, Slack transcript and Shared project keep the audience visible at every width; project scope follows the badge.

Usage fragment · Supply the application values shown below.

```tsx
<PageHeader title={title} accessory={<><Badge>{audience}</Badge><span>{scope}</span></>} overflowActions={actions} />
```

### Non-Rev project baseline

At a 375-wide viewport, the Projects accessory stacks under its title and the ⋯ follows Notifications; other routes keep their own search and account controls.

Usage fragment · Supply the application values shown below.

```tsx
<PageBar crumbs={[{ label: "Projects", href: "/dash/projects" }, { label: project.name }]} trailing={<AppControls />} /><PageHeader title={project.name} accessory={<ProjectBadge />} overflowActions={projectActions} />
```

### Your questions last in the single menu

The question list follows the page actions in ⋯. On phones it replaces the menu content with a Back row; on desktop it opens beside the menu.

Usage fragment · Supply the application values shown below.

```tsx
<PageHeader title="Portal access overview" overflowMenuLeading={<ConversationOutlineMenu items={questions} scrollContainer={logRef} />} secondaryActions={[{ label: "Sources" }]} overflowActions={[{ label: "Export" }]} />
```

### Page header with sidebar

A combined navigation and header scene for checking keyboard order on the page and in the phone sheet.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarProvider><SidebarColumn><Sidebar aria-label="Rev navigation">…</Sidebar></SidebarColumn><PageProvider><PageBar leading={<SidebarTrigger />} /><PageHeader title="Portal access overview" /></PageProvider></SidebarProvider>
```

### Rev page focus order

A composed Kit page with the Rev sidebar, bar, outline, grouped answer and composer for recording keyboard order.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarProvider><SidebarColumn><Sidebar /></SidebarColumn><PageProvider><PageBar /><PageHeader /><Conversation outline={questions} footer={<EditorComposer />}>…</Conversation></PageProvider></SidebarProvider>
```

### One row at 320, 390, 768 and 1280

The bar is one row of --header-height at every width: the title truncates with its count beside it, the search collapses to an icon and only leaves below 22rem, low-priority controls leave below 40rem, and the page's primary action becomes the compact +. No className overrides.

Usage fragment · Supply the application values shown below.

```tsx
<PageBar crumbs={[{ label: "Billing", href: "/billing" }, { label: "Invoices" }]} leading={<SidebarTrigger />}
  search={<SearchTrigger label="Search Revido" shortcut="mod+k" expandFrom="3xl" onPress={openPalette} />}
  trailing={<><PageBarItem priority="low"><RevButton /></PageBarItem><NotificationBell /><AccountMenu /></>} />
<PageHeader title="Invoices" count={51} primaryAction={{ label: "New invoice", href: "/invoices/new" }} />
```

### Inline accessory at 320px

The title truncates beside the badge in one row at 320px; focus or hover the title to read it in full.

Usage fragment · Supply the application values shown below.

```tsx
<div style={{ width: 320 }}><PageProvider><PageBar crumbs={[{ label: title }]} /><PageHeader title={title} accessoryPlacement="inline" accessory={<Badge>Only you</Badge>} /></PageProvider></div>
```

### Inline accessory at 375px

The same title and badge stay on one row at 375px.

Usage fragment · Supply the application values shown below.

```tsx
<div style={{ width: 375 }}><PageProvider><PageBar crumbs={[{ label: title }]} /><PageHeader title={title} accessoryPlacement="inline" accessory={<Badge>Only you</Badge>} /></PageProvider></div>
```

## Tokens

- `--header-height` — Compact top bar height (breadcrumb + actions). (44px)
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--warning` — Role: warning feedback tier. warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))

## Related

- [PageBar](/design/components/page-bar.md)
- [SidebarItem](/design/components/sidebar-item.md)
- [Badge](/design/components/badge.md)
- [Menu](/design/components/menu.md)
- [Conversation](/design/components/conversation.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `accessory`, `description`, `overflowMenuLeading`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "The page title. Inside a `PageBar` it becomes the bar's h1 (last breadcrumb)."
    },
    "count": {
      "type": "number",
      "description": "Item count of a list page — the standard count badge after the title. Never repeat it in the body."
    },
    "accessory": {
      "x-kit": "node",
      "description": "Small extra after the title (status badge, star). Keep it short."
    },
    "accessoryPlacement": {
      "type": "string",
      "enum": [
        "below",
        "inline"
      ],
      "description": "Keep the title and accessory on one row at every width; the title truncates.",
      "default": "below"
    },
    "ancestors": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string"
          },
          "href": {
            "type": "string"
          }
        },
        "required": [
          "label"
        ],
        "additionalProperties": false
      },
      "description": "The trail before the title when the route can't name it (folders, parent\nrecords): replaces the PageBar's route-derived ancestors."
    },
    "description": {
      "x-kit": "node",
      "description": "One line under the title. Standalone, it sits under the h1. Inside a\n`PageProvider` + `PageBar` shell the bar keeps one compact row, so the\nline renders at the top of the page body, directly under the bar's title\n(`data-slot=\"page-description\"`), at every width."
    },
    "isLoading": {
      "type": "boolean",
      "description": "The page's data is still loading: the title (the PageBar's title inside a\nshell) shows a skeleton and is announced as loading; count, accessory and\ndescription wait for the data. Actions stay. `title=\"\"` is fine meanwhile.",
      "default": false
    },
    "primaryAction": {
      "type": "object",
      "properties": {
        "label": {
          "type": "string"
        },
        "icon": {
          "$ref": "#/definitions/shared1"
        },
        "href": {
          "$ref": "#/definitions/shared2"
        },
        "disabled": {
          "type": "boolean"
        },
        "disabledReason": {
          "$ref": "#/definitions/shared3"
        }
      },
      "required": [
        "label"
      ],
      "additionalProperties": false,
      "description": "The page's main action (\"New deal\"). A labelled button on the right of the\nbar from `md` (where the sidebar shows); below `md` a \"+\" icon button after app controls (tooltip\nand accessible name = label). Never an extra row."
    },
    "secondaryActions": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared4"
      },
      "description": "Other page actions (\"Export\", \"Automations\"): buttons from `secondaryActionsFrom`, otherwise in the far-end ⋯ menu.",
      "default": []
    },
    "overflowActions": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared4"
      },
      "description": "Actions kept inside one ⋯ menu at every width.",
      "default": []
    },
    "overflowMenuLeading": {
      "x-kit": "node",
      "description": "Menu items before structured actions in the same ⋯, for example ConversationOutlineMenu."
    },
    "secondaryActionsFrom": {
      "type": "string",
      "enum": [
        "md",
        "lg"
      ],
      "description": "Width at which secondary actions become labelled buttons.",
      "default": "md"
    },
    "children": {
      "x-kit": "node",
      "description": "Custom page actions that can't be a `PageAction` (a dropdown trigger).\nPrefer `primaryAction` / `secondaryActions`: custom actions need their own\nrow below `md`. View switches and filters belong in the `ViewToolbar`."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "title"
  ],
  "definitions": {
    "shared1": {
      "x-kit": "node",
      "description": "The primary action defaults to \"+\" — also its compact form below `md`."
    },
    "shared2": {
      "type": "string",
      "description": "Navigates instead of pressing (Kit router)."
    },
    "shared3": {
      "type": "string",
      "description": "Why a disabled action cannot run; shown in the control tooltip and description."
    },
    "shared4": {
      "type": "object",
      "properties": {
        "label": {
          "type": "string"
        },
        "icon": {
          "$ref": "#/definitions/shared1"
        },
        "href": {
          "$ref": "#/definitions/shared2"
        },
        "disabled": {
          "type": "boolean"
        },
        "disabledReason": {
          "$ref": "#/definitions/shared3"
        }
      },
      "required": [
        "label"
      ],
      "additionalProperties": false
    }
  }
}
```

## Candidates

- `page-header/one-row-at-320-390-768-and-1280#invoices` — The bar is one row of --header-height at every width: the title truncates with its count beside it, the search collapses to an icon and only leaves below 22rem, low-priority controls leave below 40rem, and the page's primary action becomes the compact +. No className overrides.

## Unsupported props

- `primaryAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `secondaryActions[].onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `overflowActions[].onPress` — Event handlers are not settable props; use component events/actions with an app binding.
