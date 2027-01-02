# AppFrame

> The outer layout of an app: a sidebar beside the page, edge to edge or as one raised sheet, from the theme.

- Status: **beta**
- Category: Layout
- Import: `import { AppFrame } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/app-frame

The outer layout of an app: navigation beside the content. The theme's `frame` value sets the look. By default
the content is edge to edge; with an `inset` it is one raised sheet on the frame background, with its own
corners, a soft ring and a shadow. Below `md` the content always fills the screen. Inside a `KitViewportScope` `md` is
the width of that region.

It fills a flex parent that has a height (`<div className="flex h-dvh">`), inside `SidebarProvider`. It adds no
header or padding of its own. The content scrolls inside the sheet, so sticky headers stick to its top. Use it once per app; not for a panel inside a page (use Card).

## When to use

- Once per app, around every signed-in page.

## When not to use

- A panel inside a page: use Card.
- Sign-in and setup: use AuthLayout.

## Keyboard

- No focus stop of its own: Tab goes through the sidebar, then the page.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The page. It scrolls here, unless a child such as PageContent scrolls itself. |
| `contentAs` | `"main" \| "div"` | `"main"` | `div` inside a page that already has a main landmark. |
| `contentId` | `string` |  | The content's `id`, for a skip link. |
| `contentRef` | `Ref<HTMLElement>` |  | Ref of the scrolling content. |
| `sidebar` | `ReactNode` |  | App navigation at the starting side, normally a `Sidebar`. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { AppFrame, SidebarProvider, Sidebar, SidebarContent, SidebarItem, PageContent, Page, PageHeader } from "@revido/kit";

export function Example() {
  return (
    <SidebarProvider>
      <AppFrame sidebar={<Sidebar aria-label="Main"><SidebarContent><SidebarItem href="/projects" isActive>Projects</SidebarItem></SidebarContent></Sidebar>}>
        <PageContent><Page><PageHeader title="Projects" /></Page></PageContent>
      </AppFrame>
    </SidebarProvider>
  );
}
```

## Examples

### Edge to edge

The default look: the page fills everything beside the sidebar and scrolls on its own.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarProvider>
  <div className="flex h-dvh">
    <AppFrame sidebar={<Sidebar aria-label="Main">…</Sidebar>}>
      <PageBar crumbs={crumbs} leading={<SidebarTrigger />} />
      <PageContent>{children}</PageContent>
    </AppFrame>
  </div>
</SidebarProvider>
```

### Raised sheet

The same code with a theme that sets frame.inset: the page is a sheet with its own corners, ring and shadow.

Usage fragment · Supply the application values shown below.

```tsx
// The theme sets the look; the app's code stays the same.
createTheme({ name: "willow", surface: { page: 0 }, frame: { inset: 8, radius: 16 }, sidebar: { current: "raised" } });
```

### Beside the icon rail

A collapsed sidebar gives its room to the page; a section that peeks open floats over the sheet.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarProvider defaultCollapsed>
  <div className="flex h-dvh">
    <AppFrame sidebar={<Sidebar aria-label="Main">…</Sidebar>}>{children}</AppFrame>
  </div>
</SidebarProvider>
```

## Tokens

- `--sidebar` — Role: canvas surface tier. Sidebar background. Theme: sidebar.surface. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--frame-inset` — Room around the content sheet of AppFrame from md up; 0 is edge to edge. Theme: frame.inset. (0rem)
- `--radius-frame` — Content sheet of AppFrame. Square until the theme sets frame.inset. Theme: frame.radius. (0rem)
- `--shadow-frame` — Ring and shadow of the content sheet of AppFrame; the ring alone in dark. Flat until the theme sets frame.inset. (0 0 #0000)

## Related

- [Sidebar](https://kit.revido.co/components/sidebar.md)
- [Page](https://kit.revido.co/components/page.md)
- [AuthLayout](https://kit.revido.co/components/auth-layout.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `sidebar`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "sidebar": {
      "x-kit": "node",
      "description": "App navigation at the starting side, normally a `Sidebar`."
    },
    "children": {
      "x-kit": "node",
      "description": "The page. It scrolls here, unless a child such as PageContent scrolls itself."
    },
    "contentAs": {
      "type": "string",
      "enum": [
        "main",
        "div"
      ],
      "description": "`div` inside a page that already has a main landmark.",
      "default": "main"
    },
    "contentRef": {
      "x-kit-unsupported": "React refs point to mounted objects; wire them in the app.",
      "description": "Ref of the scrolling content."
    },
    "contentId": {
      "type": "string",
      "description": "The content's `id`, for a skip link."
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
    "children"
  ]
}
```

## Candidates

- `app-frame/sample` — A short, complete AppFrame.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `contentRef` — React refs point to mounted objects; wire them in the app.
