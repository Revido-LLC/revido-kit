"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { ImageViewer, ImageViewerTrigger, type ImageViewerItem } from "./image-viewer";

const photo = (label: string, color: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="${color}"/><text x="600" y="420" text-anchor="middle" font-family="sans-serif" font-size="56" fill="white">${label}</text></svg>`,
  )}`;

const ITEMS: ImageViewerItem[] = [
  { src: photo("Lobby", "slateblue"), alt: "The lobby", caption: "The lobby at dusk" },
  { src: photo("Roof", "seagreen"), alt: "Roof terrace", caption: "Roof terrace, before the rain" },
  { src: photo("Studio", "tomato"), alt: "Studio", caption: "Where the work happens" },
];

function ControlledGallery() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <div className="flex items-center gap-3">
      <ImageViewer items={ITEMS} isOpen={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex}>
        <ImageViewerTrigger>Review photos</ImageViewerTrigger>
      </ImageViewer>
      <span className="text-xs text-foreground-tertiary">{open ? `Viewing ${index + 1} of ${ITEMS.length}` : "Closed"}</span>
    </div>
  );
}

/** One tree that shows all of them. */
const IMAGE_VIEWER_SAMPLE = `<ImageViewer items={[{ src: "/images/front.jpg", alt: "Front of the house" }, { src: "/images/garden.jpg", alt: "Garden" }]}>
  <ImageViewerTrigger>View photos</ImageViewerTrigger>
  <ImageViewerCounter />
</ImageViewer>`;

export const { meta, examples } = defineExamples(
  {
    component: "ImageViewer",
    samples: {
      ImageViewer: IMAGE_VIEWER_SAMPLE,
      ImageViewerTrigger: IMAGE_VIEWER_SAMPLE,
      ImageViewerCounter: IMAGE_VIEWER_SAMPLE,
    },
    subcomponents: ["ImageViewerTrigger", "ImageViewerCounter"],
    category: "overlays",
    status: "beta",
    description: "A full-screen image lightbox with keyboard navigation, captions and a position counter.",
    whenToUse: [
      "Photo galleries and attachment previews that need a closer look.",
      "Evidence images in a review, with the position visible.",
    ],
    whenNotToUse: [
      "A single file of any type — use FilePreview.",
      "A thumbnail row without a lightbox — use AttachmentList.",
    ],
    keyboard: ["← / → — previous / next image (wraps)", "Escape or the close button — close the viewer"],
    tokens: ["overlay", "background-dialog", "shadow-dialog", "radius-dialog"],
    related: ["FilePreview", "AttachmentList", "Dialog"],
    preview: () => (
      <ImageViewer items={ITEMS}>
        <ImageViewerTrigger>Open gallery</ImageViewerTrigger>
      </ImageViewer>
    ),
  },
  [
    {
      name: "Gallery with captions",
      description: "Trigger buttons open the lightbox; the counter and caption follow the current image.",
      render: () => (
        <ImageViewer items={ITEMS}>
          <div className="flex flex-wrap items-center gap-2">
            {ITEMS.map((item, index) => (
              <ImageViewerTrigger key={item.src} index={index} aria-label={`Open ${item.alt}`}>
                <img src={item.src} alt="" className="h-(--size-step-12) w-(--size-step-16) rounded-control object-cover" />
              </ImageViewerTrigger>
            ))}
          </div>
        </ImageViewer>
      ),
      code: `const items = [
  { src: "/photos/lobby.jpg", alt: "The lobby", caption: "The lobby at dusk" },
  { src: "/photos/roof.jpg", alt: "Roof terrace" },
];

<ImageViewer items={items}>
  <ImageViewerTrigger>Open gallery</ImageViewerTrigger>
</ImageViewer>`,
    },
    {
      name: "Open at a chosen image",
      description: "`defaultIndex` starts the lightbox at an image; a trigger's `index` overrides it for that press.",
      render: () => (
        <ImageViewer items={ITEMS} defaultIndex={1}>
          <ImageViewerTrigger>Start at the second photo</ImageViewerTrigger>
        </ImageViewer>
      ),
      code: `<ImageViewer items={items} defaultIndex={1}>
  <ImageViewerTrigger>Start at the second photo</ImageViewerTrigger>
</ImageViewer>`,
    },
    {
      name: "Controlled",
      description: "Own the open state and the current image when the app tracks what was viewed.",
      render: () => <ControlledGallery />,
      code: `const [open, setOpen] = useState(false);
const [index, setIndex] = useState(0);

<ImageViewer
  items={items}
  isOpen={open}
  onOpenChange={setOpen}
  index={index}
  onIndexChange={setIndex}
>
  <ImageViewerTrigger index={0}>Review photos</ImageViewerTrigger>
</ImageViewer>`,
    },
  ],
);
