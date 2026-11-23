"use client";

import { Editor, type ReferenceSource } from "@revido-llc/kit/editor";

const people: ReferenceSource = {
  id: "user",
  label: "People",
  search: async query => [{ id: "ana", label: "Ana Torres" }]
    .filter(person => person.label.toLowerCase().includes(query.toLowerCase())),
};

export default function DeliveryBrief() {
  return <div className="w-full max-w-(--size-step-160)">
    <Editor aria-label="Delivery brief" sources={[people]} defaultMarkdown={
      "## Delivery brief\n\nConfirm the final scope with @[Ana Torres](user:ana) before the Friday review.\n\n- [x] Review page structure\n- [ ] Approve the handoff"
    } />
  </div>;
}
