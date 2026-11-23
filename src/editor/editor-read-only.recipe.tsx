"use client";

import { EditorReadOnly, type ReferenceSource } from "@revido-llc/kit/editor";

const sources: ReferenceSource[] = [
  {
    id: "user",
    label: "People",
    search: async () => [{ id: "ana", label: "Ana Torres" }],
    renderPreview: ({ label }) => <div className="flex flex-col gap-1">
      <strong className="text-body">{label}</strong>
      <span className="text-body text-foreground-secondary">Design lead</span>
    </div>,
  },
  {
    id: "doc",
    label: "Docs",
    search: async () => [{ id: "spec", label: "Delivery spec" }],
    renderPreview: ({ label }) => <div className="flex flex-col gap-1">
      <strong className="text-body">{label}</strong>
      <span className="text-body text-foreground-secondary">Website launch</span>
    </div>,
  },
];

export default function DeliveryDecision() {
  return <EditorReadOnly
    markdown={"## Decision\n\n@[Ana Torres](user:ana) approved [[id:spec|Delivery spec]]."}
    sources={sources} commentAnchors={{ anchors: [{ id: "comment-1", from: 12, to: 13 }] }}
  />;
}
