"use client";

import { useState } from "react";
import { Send, Paperclip, Lock } from "lucide-react";
import { Button } from "../components/button/button";
import { defineExamples } from "../lib/examples";
import { Editor } from "./editor";
import { EditorComposer } from "./composer";
import { EditorReadOnly } from "./read-only";
import { fromMarkdown } from "./codec/from-markdown";

const mentions = [
  { id: "ana", label: "Ana Torres", kind: "user" },
  { id: "issue-17", label: "Issue 17", kind: "issue" },
];
function CommentExample() {
  const [value, setValue] = useState(fromMarkdown(""));
  const [sent, setSent] = useState(false);
  const submit = () => {
    setSent(true);
    setValue(fromMarkdown(""));
  };
  return (
    <div className="flex flex-col gap-2">
      <EditorComposer
        aria-label="Comment"
        value={value}
        onChange={({ json }) => {
          setValue(json);
          setSent(false);
        }}
        onSubmit={submit}
        mentionProvider={async (query) =>
          mentions.filter((m) =>
            m.label.toLowerCase().includes(query.toLowerCase())
          )
        }
        storageKey="kit-editor-example-height"
        footer={{
          left: (
            <span className="flex items-center gap-1 text-xs text-foreground-tertiary">
              <Lock aria-hidden className="size-3" />
              Internal only
            </span>
          ),
          right: (
            <>
              <Button aria-label="Attach image" variant="ghost" size="icon-sm">
                <Paperclip aria-hidden />
              </Button>
              <Button size="sm" onPress={submit}>
                <Send aria-hidden />
                Send
              </Button>
            </>
          ),
        }}
      />
      {sent ? (
        <p role="status" className="text-xs text-foreground-tertiary">
          Comment sent
        </p>
      ) : null}
    </div>
  );
}
export const { meta, examples } = defineExamples(
  {
    component: "Editor",
    category: "forms",
    status: "beta",
    description:
      "Selection formatting and / commands with canonical JSON and portable derived Markdown; no fixed toolbar.",
    subcomponents: ["EditorComposer", "EditorReadOnly"],
    whenToUse: [
      "Record descriptions, documents, and comment composers.",
      "Use value JSON for saved records; defaultMarkdown loads legacy records. onChange emits both; servers re-derive Markdown from validated JSON.",
      "Import from @revido-llc/kit/editor and install its optional TipTap 3.30.5 peers.",
    ],
    whenNotToUse: [
      "Single-line names (TextField or EditableTitle).",
      "Editing the JSON and Markdown independently: JSON preserves mention identities, media, marks and anchors; Markdown serves integrations, search, email and diffs.",
    ],
    keyboard: [
      "⌘B / ⌘I / ⌘U / ⌘⇧X — formatting",
      "⌘K — inline link field",
      "⌘E — code",
      "⌥F10 — focus the format bar",
      "/ — insert block; @ — mention; [[ — link a document",
      "Arrow keys / Enter / Escape — choose or dismiss suggestions",
      "Composer Enter — send; Shift+Enter — new line",
      "Resize handle ↑ / ↓ — 16px; Home / End — minimum / maximum",
    ],
    tokens: [
      "foreground",
      "foreground-tertiary",
      "background-raised",
      "primary-subtle",
      "primary-text",
      "border",
      "warning-subtle",
      "radius-card",
      "shadow-popover",
    ],
    related: ["Popover", "Toolbar", "TextField", "Menu"],
    controls: {
      variant: {
        type: "select",
        options: ["inline", "document", "composer"],
        default: "inline",
      },
      readOnly: { type: "boolean", default: false },
    },
    playground: ({ variant, readOnly }) => (
      <Editor
        aria-label="Editor playground"
        variant={variant as "inline" | "document" | "composer"}
        readOnly={readOnly}
        defaultMarkdown="Select this text to format it, or start a new line with /."
      />
    ),
    playgroundCode: ({ variant, readOnly }) =>
      `import { Editor } from "@revido-llc/kit/editor";\n<Editor aria-label="Description" variant="${variant}"${
        readOnly ? " readOnly" : ""
      } />`,
  },
  [
    {
      name: "Descriptions and documents",
      render: () => (
        <div className="flex flex-col gap-6">
          <Editor
            aria-label="Description"
            defaultMarkdown="Select a few words to format them. Type / for blocks."
          />
          <Editor
            aria-label="Document"
            variant="document"
            defaultMarkdown={
              "# Delivery plan\n\n- [x] Agree on scope\n- [ ] Review the first draft\n\n| Stage | Owner |\n| --- | --- |\n| Review | Ana |"
            }
            mentionProvider={async (q) =>
              mentions.filter((m) =>
                m.label.toLowerCase().includes(q.toLowerCase())
              )
            }
            wikilinks={{
              search: async () => [{ id: "spec", title: "Delivery spec" }],
            }}
          />
        </div>
      ),
      code: 'import { Editor } from "@revido-llc/kit/editor";\n<Editor aria-label="Description" defaultMarkdown={legacyMarkdown} onChange={({ json, markdown }) => save({ json, markdown })} />',
    },
    {
      name: "Comment composer",
      render: () => <CommentExample />,
      code: 'import { EditorComposer } from "@revido-llc/kit/editor";\n<EditorComposer aria-label="Comment" value={draft} onChange={({ json }) => setDraft(json)} onSubmit={send} storageKey="comment-height" footer={{ left: <InternalOnly />, right: <Send /> }} />',
    },
    {
      name: "Read-only with identity links and anchors",
      render: () => (
        <EditorReadOnly
          markdown={
            "## Decision\n\n@[Ana](user:ana) approved [[id:spec|Delivery spec]]."
          }
          commentAnchors={{ anchors: [{ id: "comment-1", from: 12, to: 13 }] }}
        />
      ),
      code: 'import { EditorReadOnly } from "@revido-llc/kit/editor";\n<EditorReadOnly value={record.description_json} markdown={record.description} />',
    },
  ]
);
