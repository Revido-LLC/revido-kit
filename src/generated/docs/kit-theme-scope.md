# KitThemeScope

> Apply one Kit theme to a region and the overlays it opens.

- Status: **beta**
- Category: Layout
- Import: `import { KitThemeScope } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/kit-theme-scope

Scope a theme, with its font, to a subtree and its overlays. The overlay host escapes
clipping containers and stays inside an existing modal boundary.
The font needs the Kit's stylesheet on the page (`@revido/kit/css` or `@revido/kit/css/base.css`); the app loads its files itself.

## When to use

- Show a themed preview or embed a differently themed app in an existing page.

## When not to use

- For an app-wide theme, set theme variables and mode on the document.

## Keyboard

- The scope adds no focus stop. Each overlay keeps its own keyboard behavior.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Contents that use the scoped theme, including controls that open overlays. |
| `theme` (required) | `KitThemeSnapshot` |  | Portable theme variables and display mode for this region. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { KitThemeScope, Button } from "@revido/kit";
import { createKitThemeSnapshot, createTheme } from "@revido/kit/tokens";

export function Example() {
  const theme = createKitThemeSnapshot(createTheme({ name: "forest", colors: { brand: "#136F53" } }), "light");

  return (
    <KitThemeScope theme={theme}>
      <Button>Save</Button>
    </KitThemeScope>
  );
}
```

## Examples

### Themed drawer

The drawer keeps the preview’s accent and color mode while it is open.

Runnable example

```tsx
"use client";

import { useState } from "react";
import { Button, KitThemeScope, Sheet, SheetBody, SheetHeader, SheetTitle } from "@revido/kit";
import { createKitThemeSnapshot, createTheme } from "@revido/kit/tokens";

const theme = createKitThemeSnapshot(createTheme({ name: "forest", colors: { brand: "#136F53" } }), "dark");

export default function ThemedDrawer() {
  const [open, setOpen] = useState(false);
  return (
    <KitThemeScope theme={theme} className="rounded-card bg-background p-4 text-foreground">
      <Button onPress={() => setOpen(true)}>Open themed drawer</Button>
      <Sheet isOpen={open} onOpenChange={setOpen}>
        <SheetHeader><SheetTitle>Delivery details</SheetTitle></SheetHeader>
        <SheetBody>Controls in the drawer use the same theme as its trigger.</SheetBody>
      </Sheet>
    </KitThemeScope>
  );
}
```

## Related

- [KitProvider](https://kit.revido.co/components/kit-provider.md)
- [OverlayHost](https://kit.revido.co/components/overlay-host.md)
- [Sheet](https://kit.revido.co/components/sheet.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "theme": {
      "type": "object",
      "properties": {
        "version": {
          "type": "number",
          "const": 1
        },
        "mode": {
          "type": "string",
          "enum": [
            "light",
            "dark"
          ]
        },
        "variables": {
          "x-kit-unsupported": "Record<`--${string}`, string> has no expressible JSON fields."
        }
      },
      "required": [
        "version",
        "mode",
        "variables"
      ],
      "additionalProperties": false,
      "description": "Portable theme variables and display mode for this region."
    },
    "children": {
      "x-kit": "node",
      "description": "Contents that use the scoped theme, including controls that open overlays."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "theme",
    "children"
  ]
}
```

## Candidates

- `kit-theme-scope/themed-drawer` — The drawer keeps the preview’s accent and color mode while it is open. (documented: Prop theme is not a literal or binding.)

## Unsupported props

- `theme.variables` — Record<`--${string}`, string> has no expressible JSON fields.
