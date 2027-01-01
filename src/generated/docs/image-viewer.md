# ImageViewer

> A full-screen image lightbox with keyboard navigation, captions and a position counter.

- Status: **beta**
- Category: Overlays
- Import: `import { ImageViewer, ImageViewerTrigger, ImageViewerCounter } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/image-viewer

Full-screen image lightbox for a set of images. Trigger buttons open it at a
chosen image; ← and → move between images with wrap-around (in right-to-left
text ← is the next one, as on the buttons), Escape or the close button
dismisses it, and focus returns to the trigger.

Use for photo galleries, attachment previews and evidence in a review. For a
single file of any type use FilePreview; for a thumbnail row use AttachmentList.

## When to use

- Photo galleries and attachment previews that need a closer look.
- Evidence images in a review, with the position visible.

## When not to use

- A single file of any type — use FilePreview.
- A thumbnail row without a lightbox — use AttachmentList.

## Keyboard

- ← / → — previous / next image (wraps)
- Escape or the close button — close the viewer

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `ImageViewerItem[]` |  | Images shown in the lightbox, in order. |
| `children` | `ReactNode` |  | Content around the lightbox, usually {@link ImageViewerTrigger} buttons. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `defaultIndex` | `number` | `0` | Initial image while uncontrolled. |
| `defaultOpen` | `boolean` |  | Initial open state while uncontrolled. |
| `index` | `number` |  | Controlled current image. Omit with `defaultIndex` to let the viewer keep it. |
| `isOpen` | `boolean` |  | Controlled open state. |
| `onIndexChange` | `((index: number) => void)` |  | Called with the new image index after navigation or a trigger press. |
| `onOpenChange` | `((isOpen: boolean) => void)` |  | Called when the lightbox opens or closes. |

## Sample

Short and complete, with made-up data.

```tsx
import { ImageViewer, ImageViewerTrigger, ImageViewerCounter } from "@revido/kit";

export function Example() {
  return (
    <ImageViewer items={[{ src: "/images/front.jpg", alt: "Front of the house" }, { src: "/images/garden.jpg", alt: "Garden" }]}>
      <ImageViewerTrigger>View photos</ImageViewerTrigger>
      <ImageViewerCounter />
    </ImageViewer>
  );
}
```

## Examples

### Gallery with captions

Trigger buttons open the lightbox; the counter and caption follow the current image.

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

### Open at a chosen image

`defaultIndex` starts the lightbox at an image; a trigger's `index` overrides it for that press.

Usage fragment · Supply the application values shown below.

```tsx
<ImageViewer items={items} defaultIndex={1}>
  <ImageViewerTrigger>Start at the second photo</ImageViewerTrigger>
</ImageViewer>
```

### Controlled

Own the open state and the current image when the app tracks what was viewed.

Usage fragment · Supply the application values shown below.

```tsx
const [open, setOpen] = useState(false);
const [index, setIndex] = useState(0);

<ImageViewer
  items={items}
  isOpen={open}
  onOpenChange={setOpen}
  index={index}
  onIndexChange={setIndex}
>
  <ImageViewerTrigger index={0}>Review photos</ImageViewerTrigger>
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
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "src": {
            "type": "string"
          },
          "alt": {
            "type": "string"
          },
          "caption": {
            "type": "string"
          }
        },
        "required": [
          "src",
          "alt"
        ],
        "additionalProperties": false
      },
      "description": "Images shown in the lightbox, in order."
    },
    "index": {
      "type": "number",
      "description": "Controlled current image. Omit with `defaultIndex` to let the viewer keep it."
    },
    "defaultIndex": {
      "type": "number",
      "description": "Initial image while uncontrolled.",
      "default": 0
    },
    "isOpen": {
      "type": "boolean",
      "description": "Controlled open state."
    },
    "defaultOpen": {
      "type": "boolean",
      "description": "Initial open state while uncontrolled."
    },
    "children": {
      "x-kit": "node",
      "description": "Content around the lightbox, usually {@link ImageViewerTrigger} buttons."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "items"
  ]
}
```

### Events

```json
[
  {
    "name": "onIndexChange",
    "payload": {
      "type": "number"
    }
  },
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `image-viewer/sample` — A short, complete ImageViewer.

## Unsupported props

- `onIndexChange` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
