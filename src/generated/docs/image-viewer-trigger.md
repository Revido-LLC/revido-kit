# ImageViewerTrigger

> A semantic button that opens the surrounding {@link ImageViewer}, optionally
at a specific image (`index`).

- Status: **beta**
- Category: Overlays
- Import: `import { ImageViewerTrigger } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/image-viewer-trigger

A semantic button that opens the surrounding {@link ImageViewer}, optionally
at a specific image (`index`). Style the thumbnail yourself through
`className`; the button carries no visual surface of its own.

## When to use

- Use ImageViewerTrigger in ImageViewer.

## When not to use

- Use ImageViewer for the full pattern.

## Keyboard

- ← / → — previous / next image (wraps)
- Escape or the close button — close the viewer

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `index` | `number` | `0` | Image to open at. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { ImageViewerTrigger, ImageViewer, ImageViewerCounter } from "@revido/kit";

export function Example() {
  return (
    <ImageViewer items={[{ src: "/images/front.jpg", alt: "Front of the house" }, { src: "/images/garden.jpg", alt: "Garden" }]}>
      <ImageViewerTrigger>View photos</ImageViewerTrigger>
      <ImageViewerCounter />
    </ImageViewer>
  );
}
```

See [ImageViewer](https://kit.revido.co/components/image-viewer.md) for the complete composition.

## Examples

### Gallery with captions

Shows ImageViewerTrigger in the ImageViewer pattern. Use it when composing that part of ImageViewer.

Usage fragment · Supply the application values shown below.

```tsx
const items = [
  { src: "/photos/lobby.jpg", alt: "The lobby", caption: "The lobby at dusk" },
  { src: "/photos/roof.jpg", alt: "Roof terrace" },
];

<ImageViewer items={items}>
  <ImageViewerTrigger>Open gallery</ImageViewerTrigger>
</ImageViewer>
```

## Tokens

- `--overlay` — Role: modal backdrop tier below dialog panels. Modal backdrop. (oklch(0.13 0.0044 75 / 45%) / dark oklch(0.13 0.0044 75 / 60%))
- `--background-dialog` — Dialog, Sheet, RecordDrawer and Peek surface. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-dialog` — Dialogs, sheets and the peek panel. (0 4px 8px 0px oklch(0.25 0.02 75 / 6%), 0 24px 48px -8px oklch(0.25 0.02 75 / 20%) / dark 0 0 0 1px oklch(1 0 0 / 7%), 0 24px 48px -8px oklch(0 0 0 / 60%))
- `--radius-dialog` — Dialogs and sheets. (1rem)

## Related

- [FilePreview](https://kit.revido.co/components/file-preview.md)
- [AttachmentList](https://kit.revido.co/components/attachment-list.md)
- [Dialog](https://kit.revido.co/components/dialog.md)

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
    "index": {
      "type": "number",
      "description": "Image to open at.",
      "default": 0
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
    },
    "disabled": {
      "type": "boolean"
    },
    "form": {
      "type": "string"
    },
    "name": {
      "type": "string"
    },
    "value": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        {
          "type": "number"
        }
      ]
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `image-viewer-trigger/sample` — A short, complete ImageViewerTrigger.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
