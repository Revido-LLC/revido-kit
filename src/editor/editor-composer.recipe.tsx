"use client";

import { useRef, useState } from "react";
import { EditorComposer, type EditorHandle, type ReferenceSource } from "@revido-llc/kit/editor";

const people = [{ id: "ana", label: "Ana Torres" }, { id: "marco", label: "Marco Silva" }];
const sources: ReferenceSource[] = [{
  id: "user",
  label: "People",
  search: async (query, { signal }) => {
    signal.throwIfAborted();
    return people.filter(person => person.label.toLowerCase().includes(query.toLowerCase()));
  },
}];

export default function ProjectComment() {
  const editor = useRef<EditorHandle>(null);
  const [sent, setSent] = useState("");
  const send = () => setSent(editor.current?.getText().trim() ?? "");
  return (
    <div className="flex w-full max-w-(--size-step-160) flex-col gap-3">
      <EditorComposer ref={editor} aria-label="Project comment"
        placeholder="Write a comment. Type @ to mention someone." sources={sources}
        submitShortcut="mod-enter" onSubmit={send} sendAction={{ onPress: send }} />
      {sent && <p role="status" className="text-body text-foreground-secondary">Sent in this demo. {sent}</p>}
    </div>
  );
}
