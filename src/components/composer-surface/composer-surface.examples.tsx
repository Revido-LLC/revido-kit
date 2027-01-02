"use client";

import { ArrowUp } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { DraftStatus } from "../draft-status/draft-status";
import { ComposerSurface } from "./composer-surface";

const REPLY = "Hi Hanna,\n\nYour bike is ready. We replaced the chain and both brake pads. You can collect it today until 18:00.";

export const { meta, examples } = defineExamples(
  {
    component: "ComposerSurface",
    samples: {
      ComposerSurface: `<ComposerSurface header="New message">
  <Textarea aria-label="Message" variant="ghost" />
</ComposerSurface>`,
    },
    category: "layout",
    status: "beta",
    description: "The composer's sheet without an editor, for a prepared reply shown as text.",
    whenToUse: ["A prepared reply with Edit and Send."],
    whenNotToUse: ["Writing: use EditorComposer.", "Other content: use Card."],
    keyboard: ["Tab moves through the header and footer controls."],
    tokens: ["background-raised", "radius-dialog"],
    related: ["EditorComposer", "DraftStatus"],
    preview: () => <ComposerSurface className="w-full" header={<DraftStatus status="ready" />}>Your bike is ready.</ComposerSurface>,
    playground: () => <ComposerSurface elevation="raised" header={<DraftStatus status="ready" />} footer={{ right: <Button>Send</Button> }}>{REPLY}</ComposerSurface>,
  },
  [
    {
      name: "Prepared reply",
      description: "Edit puts an EditorComposer with the same elevation and header in its place; the text does not move.",
      render: () => (
        <ComposerSurface elevation="raised" header={<DraftStatus status="ready" />} footer={{ left: <Button variant="quiet" size="sm">Discard</Button>, right: <><Button variant="ghost">Edit</Button><Button>Send<ArrowUp aria-hidden /></Button></> }}>
          {REPLY}
        </ComposerSurface>
      ),
      code: `{isEditing ? (
  <EditorComposer elevation="raised" aria-label="Reply" header={status} value={draft} onChange={({ json }) => setDraft(json)} sendAction={{ onPress: send, label: "Send", showLabel: true }} />
) : (
  <ComposerSurface elevation="raised" header={status} footer={{ right: <><Button variant="ghost" onPress={edit}>Edit</Button><Button onPress={send}>Send<ArrowUp aria-hidden /></Button></> }}>
    {text}
  </ComposerSurface>
)}`,
    },
  ],
);
