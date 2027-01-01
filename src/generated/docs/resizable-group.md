# ResizableGroup

> Panels split by a 1px handle the user can drag or move with arrow keys; layout persisted by the app.

- Status: **beta**
- Category: Layout
- Import: `import { ResizableGroup, ResizablePanel, ResizableHandle } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/resizable-group

Splits an area into panels the user can resize by dragging or with arrow
keys on the handle: list + peek, sidebar + content, editor + preview.

Persist sizes with `onLayoutChanged` (fires once a drag/keypress ends) and
feed them back via `defaultLayout` — apps store it in a cookie so the server
renders the remembered split. Not for fixed layouts (use CSS grid).

## When to use

- List + peek, sidebar + content, editor + preview.

## When not to use

- Fixed layouts — use CSS grid.
- Showing/hiding a panel — use Sheet or a toggle.

## Keyboard

- Tab — focus the handle
- Arrow keys — resize
- Home / End — min / max
- Enter — collapse (collapsible panels)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  | Panel and Separator components that comprise this group. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### List + peek

Persist with onLayoutChanged (fires when a drag ends) → cookie → defaultLayout.

Usage fragment · Supply the application values shown below.

```tsx
<ResizableGroup
  id="tasks"
  defaultLayout={savedLayout}
  onLayoutChanged={(layout, meta) => meta.isUserInteraction && saveCookie("tasks-layout", layout)}
>
  <ResizablePanel id="list" defaultSize="60%" minSize="200px">…</ResizablePanel>
  <ResizableHandle />
  <ResizablePanel id="peek" minSize="240px">…</ResizablePanel>
</ResizableGroup>
```

### Projects beside details

Let people choose how much room the list and the open record each get.

Usage fragment · Supply the application values shown below.

```tsx
<ResizableGroup>
  <ResizablePanel>
    <ListView aria-label="Projects">
      <ListRow id="portal" title="Client portal" />
      <ListRow id="rebrand" title="Fernwood rebrand" />
    </ListView>
  </ResizablePanel>
  <ResizableHandle />
  <ResizablePanel>
    <Card>
      <CardHeader>
        <CardTitle>Client portal</CardTitle>
      </CardHeader>
      <CardContent>Launches in November.</CardContent>
    </Card>
  </ResizablePanel>
</ResizableGroup>
```

### Large grip

Two cards with a grip and no line between them. On a touch screen 44px around the grip can be grabbed.

Usage fragment · Supply the application values shown below.

```tsx
<ResizableGroup>
  <ResizablePanel id="board" minSize="25%"><Card className="h-full">…</Card></ResizablePanel>
  <ResizableHandle variant="grip" />
  <ResizablePanel id="notes" minSize="25%"><Card className="h-full">…</Card></ResizablePanel>
</ResizableGroup>
```

## Tokens

- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-strong` — Emphasised separators: hovered cards, split views. (oklch(0.13 0.0044 75 / 26%) / dark oklch(1 0 75 / 24%))
- `--foreground-quaternary` — Disabled text and decorative icons only. Fails AA on purpose: never use it for text someone must read. (oklch(0.6 0.0077 75) / dark oklch(0.5 0.008 75))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [Sheet](https://kit.revido.co/components/sheet.md)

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
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "disabled": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `resizable-group/projects-beside-details` — Let people choose how much room the list and the open record each get.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
