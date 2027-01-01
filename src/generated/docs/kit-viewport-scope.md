# KitViewportScope

> Lets an app shown in a part of a page take its layout from the width of that part.

- Status: **beta**
- Category: Layout
- Import: `import { KitViewportScope } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/kit-viewport-scope

Lets an app shown in a part of a page, such as a preview or a split screen, take its layout from the width of that
part. `AppFrame`, `Sidebar`, `PageProvider`, `PageBar`, `PageHeader`, `PageContent`, `PageInset`, `PageEdge`,
`ResponsivePanel`, `FilterButton` and `DisplayOptions` inside it follow the region; without it they follow the window.
A `Sheet` slides in over the region instead of over the window. Other layers (Dialog, Popover, Menu) still have the
whole window. What is `fixed` inside stays in the region as well. Write `at-sm:`, `at-md:`, `at-lg:`, `below-sm:` and `below-md:` for the
same in your own classes: they follow the region in a scope, and the window elsewhere.

## When to use

- Show an app or a screen in a preview, a split view or a docs page, where it has less room than the window.

## When not to use

- An app that fills the window: it follows the window by itself.
- A theme for one region — use KitThemeScope.

## Keyboard

- The scope adds no focus stop.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The app or screen that takes its layout from the width of this region. |
| `className` | `string` |  | Classes for the region. It is as wide as its place; give it a height for an app that fills one, such as `h-full`. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { KitViewportScope, PageContent, Page, PageHeader } from "@revido/kit";

export function Example() {
  return (
    <KitViewportScope>
      <PageContent><Page><PageHeader title="Projects" /></Page></PageContent>
    </KitViewportScope>
  );
}
```

## Examples

### An app in a narrow column

The bar shows its phone layout on a wide screen too: a link back, and the actions as icons beside the title.

Usage fragment · Supply the application values shown below.

```tsx
<KitViewportScope>
  <PageProvider>
    <PageBar crumbs={crumbs} />
    <PageContent>{children}</PageContent>
  </PageProvider>
</KitViewportScope>
```

## Related

- [KitThemeScope](https://kit.revido.co/components/kit-theme-scope.md)
- [PageBar](https://kit.revido.co/components/page-bar.md)
- [FilterButton](https://kit.revido.co/components/filter-button.md)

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
      "x-kit": "node",
      "description": "The app or screen that takes its layout from the width of this region."
    },
    "className": {
      "type": "string",
      "description": "Classes for the region. It is as wide as its place; give it a height for an app that fills one, such as `h-full`. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

## Candidates

- `kit-viewport-scope/sample` — A short, complete KitViewportScope.
