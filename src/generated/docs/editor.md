# Editor

> Selection formatting, project-configured references, inline media and / commands with channel profiles, optional fixed toolbar, canonical JSON and portable transport codecs.

- Status: **beta**
- Category: Forms
- Import: `import { Editor, EditorComposer, EditorReadOnly, EditorProvider } from "@revido-llc/kit/editor";`
- Live docs: /design/components/editor

Channel-aware rich text with selection formatting and / commands. Use toolbar for persistent controls, or EditorReadOnly for display.
Localize toolbar, menu, media and announcement copy through `KitProvider messages`
or nested `KitProvider messages`. App-authored document content, references,
extra slash commands and errors remain app owned. See `@revido-llc/kit/docs/localization.md`.

## When to use

- Record descriptions, documents, and comment composers.
- Use profile=email for email formatting/alignment, profile=whatsapp for WhatsApp-supported formatting, or profile=whatsapp-markup-literal to preserve typed markup. Custom profiles accept allowedMarks/allowedNodes and inputRules; inputRules on Editor overrides the profile.
- Profiles govern initial/controlled content, menus, shortcuts, rules and paste. A pasted fragment with unsupported content degrades entirely to plain text; text style and alignment the profile does not allow are stripped instead, keeping the rest of the paste. Changing profile normalizes the current draft; changing input rules preserves the engine, selection and undo history.
- Use toolbar for fixed controls, textboxClassName/textboxAttributes for textbox hooks, ref for focus/blur/getText, isDisabled to block edits, and onPaste to intercept paste (return true or preventDefault).
- Composer submitShortcut is enter, mod-enter or none; onSubmit receives the original KeyboardEvent. Omit to retain legacy submission. Shift+Enter adds a block; Mod+Shift+Enter also submits in mod-enter mode.
- Import toHtml/fromHtml and toWhatsAppMarkup/fromWhatsAppMarkup from @revido-llc/kit/editor/codec on the server. HTML is a minimal sanitized email subset with safe hrefs. Codecs omit persistence IDs and unsupported formatting, so keep JSON as the source of truth.
- Call fromHtml inside try/catch: it throws a RangeError for input over 1,000,000 characters, nesting deeper than 100 elements, or HTML whose document would fail validateRichDoc (over 100,000 nodes or 1,000,000 bytes of JSON). Links beyond 200 keep their text. It is a small subset reader, not a browser parser: do not use it as a server-side gate for untrusted HTML; validate with validateRichDoc.
- Text style is the textStyle mark (color, backgroundColor, fontSize, fontFamily) plus paragraph textAlign. Without a profile the full schema applies and text style is kept; profile=email keeps it and adds font, size, text colour and highlight toolbar controls; WhatsApp and custom profiles that do not list textStyle strip pasted styles and keep the rest of the paste. Paste follows the browser and TipTap (span styles and <font> attributes, nested spans merged); fromHtml reads the styles of inline elements. Safe values are normalized (named colours to hex, sizes clamped to 8–72 px/pt, unsafe font names left out); validateRichDoc accepts only canonical values. safeTextColor, safeFontSize, safeFontFamily and FONT_SIZE_PRESETS/FONT_FAMILY_PRESETS come from /editor/codec; setTextStyle sets or clears (null) values.
- WhatsApp codecs support backslash escapes for literal delimiters and block prefixes; transport normalizes marks and omits code language/alignment. They are a codec pair, not a full WhatsApp client parser. Inputs over 1,000,000 characters or 100 nested levels are refused.
- Configure reference sources once with EditorProvider; editor sources extend the provider and replace sources with the same id for a project.
- Use value JSON for saved records; defaultMarkdown loads legacy records. onChange emits both; servers re-derive Markdown from validated JSON.
- Paste, drop or pick inline images with onUploadImage; paste YouTube, Vimeo or Loom URLs on their own line, or use /video and onUploadVideo.
- Upload callbacks receive file and { onProgress } and return { src, displaySrc?, alt?, width?, height? } or null. src is a durable token-free path; displaySrc is a session-only preview.
- Private media uses resolveMediaSrc on EditorProvider, Editor or EditorReadOnly; JSON and Markdown keep the storage path. MCP consumers resolve paths through their own storage.
- Import from @revido-llc/kit/editor and install its optional TipTap 3.30.5 peers.

## When not to use

- Single-line names (TextField or EditableTitle).
- Editing the JSON and Markdown independently: JSON preserves reference identities, media dimensions, marks and anchors; Markdown serves integrations, search, email and diffs.
- Persisting private signed URLs or local previews: upload callbacks return a durable src, with an optional signed displaySrc for immediate preview.

## Keyboard

- ⌘B / ⌘I / ⌘U / ⌘⇧S — formatting
- ⌘K — inline link field
- ⌘E — code
- ⌥F10 — focus the format bar
- / after whitespace or at a block start — insert a block; unmatched commands close the menu
- @ — search configured sources; # / [[ — dedicated triggers when configured
- @ type words and Ctrl+Shift+← / → — filter reference results when configured
- Arrow keys / Tab / Enter / Escape — navigate reference groups, choose or dismiss suggestions
- Composer Enter — send by default; submitShortcut chooses Enter, Cmd/Ctrl+Enter or none; Shift+Enter — new line
- Fixed toolbar arrows — move between controls; Tab — leave toolbar
- Resize handle ↑ / ↓ — 16px; Home / End — minimum / maximum

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  | Accessible name for the editor; provide it when the control needs a clear label. |
| `agent` | `EditorAgentConfig` |  | Opt into the mounted agent bridge for this app-authorized record field. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `commentAnchors` | `{ anchors: { id: string; from: number; to: number; }[]; onCommentSelection?: ((anchor: { from: number; to: number; text: string; }) => void); onAnchorClick?:…` |  | Comment ranges and selection callbacks; provide them when the document supports anchored discussion. |
| `defaultMarkdown` | `string` |  | Initial Markdown for an uncontrolled editor; use it when no controlled value is supplied. |
| `extraSlashCommands` | `SlashCommand[]` |  | Additional app-specific slash commands; provide them to extend the editor command menu. |
| `inputRules` | `boolean` |  | Override the profile's Markdown typing rules. |
| `isDisabled` | `boolean` |  | Disable editing and submission while retaining the textbox for assistive technology. |
| `menuAnchorRef` | `RefObject<HTMLElement>` |  | Composer shell used as the top edge when a suggestion menu opens above it. |
| `menuPlacement` | `"auto" \| "top" \| "bottom"` |  | Preferred toolbar placement; choose top or bottom when automatic placement is unsuitable. |
| `onChange` | `((value: { json: RichDoc; markdown: string; }) => void)` |  | Receive both RichDoc JSON and Markdown after edits; use it to persist editor content. |
| `onPaste` | `((event: ClipboardEvent) => boolean \| void)` |  | Return true or preventDefault to handle paste; otherwise the profile policy runs. |
| `onSubmit` | `((event: KeyboardEvent) => void)` |  | Keyboard submission receives the original key event, including shiftKey. |
| `onUploadImage` | `MediaUploader` |  | Upload inserted images and return their URL; provide it when image insertion is enabled. |
| `onUploadVideo` | `MediaUploader` |  | Upload inserted videos and return their URL; provide it when video insertion is enabled. |
| `placeholder` | `string` |  | Hint shown before a value is entered; use it to suggest the expected editor input. |
| `profile` | `EditorProfileInput` |  | Built-in channel or custom allowlists. Omit for the complete editor vocabulary. |
| `readOnly` | `boolean` |  | Prevent editing the editor while keeping its content visible; use it for view-only contexts. |
| `resolveMediaSrc` | `MediaSrcResolver` |  | Overrides the provider's display resolver without changing saved media identities. |
| `slashCommands` | `boolean` | `true` | Keep the built-in formatting / menu in editors that use it. |
| `sources` | `ReferenceSource<unknown>[]` |  | Extends EditorProvider sources, overriding an existing source with the same id. |
| `submitOnModEnter` | `boolean` |  | Legacy option: also submit on Cmd/Ctrl+Enter. submitShortcut takes precedence. Default false. |
| `submitShortcut` | `"enter" \| "mod-enter" \| "none"` |  | Explicit composer shortcut. Shift+Enter always inserts a newline; Mod+Shift+Enter also submits in mod-enter mode. |
| `templateHeadings` | `readonly TemplateHeading[]` |  | Create-only template headings: protect their text and show a guidance line under each. Read at mount. |
| `textboxAttributes` | `Record<string, string>` |  | Extra DOM attributes on the textbox; Kit owns role, label, multiline and disabled state. |
| `textboxClassName` | `string` |  | Applied to the contenteditable textbox; className continues to style the surface. |
| `toolbar` | `boolean` |  | Show a fixed, keyboard-accessible formatting toolbar. Default false. |
| `triggerMenus` | `Record<string, ReferenceTriggerMenu>` |  | Menu copy and optional type filters, keyed by trigger character. |
| `value` | `RichDoc` |  | Controlled RichDoc content; provide it when the application owns document state. |
| `variant` | `"inline" \| "document" \| "composer"` |  | Visual treatment for the editor; choose the variant that matches its context and emphasis. |

## Examples

### Delivery brief

Edit a Markdown document with task items and a formatting menu.

Runnable example

```tsx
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
```

### Descriptions and documents

Shows descriptions and documents with Editor. Use it for record descriptions, documents, and comment composers.

Usage fragment · Supply the application values shown below.

```tsx
import { Editor } from "@revido-llc/kit/editor";
<Editor aria-label="Description" defaultMarkdown={legacyMarkdown} onChange={({ json, markdown }) => save({ json, markdown })} />
```

### References

One @ search groups People, Docs, Issues and Projects. Each source controls its search row, inline chip and link target.

Usage fragment · Supply the application values shown below.

```tsx
import { Editor, type ReferenceSource } from "@revido-llc/kit/editor";
const usersSource: ReferenceSource = {
  id: "user", label: "People",
  search: (query, { signal }) => api.searchPeople(query, { signal }),
  renderItem: (item) => <PersonRow person={item} />,
  renderChip: (item) => <PersonChip name={item.label} />,
  href: (item) => `/people/${item.id}`,
};
<Editor aria-label="Description" sources={[usersSource, docsSource, issuesSource, projectsSource]} />
```

### Composer triggers

A Rev-style composer with typed @ filters, $ agents and / skills. Slash formatting is disabled only here.

Usage fragment · Supply the application values shown below.

```tsx
import { EditorComposer } from "@revido-llc/kit/editor";
<EditorComposer aria-label="Rev message" menuPlacement="auto" slashCommands={false} sources={[people, deals, agentsWithDollarTrigger, skillsWithSlashTrigger]} triggerMenus={{ "@": { label: "People and records", filters }, "$": { label: "Agents" }, "/": { label: "Skills" } }} />
```

### Per-project setup

Share one registry across a project's document and comment editors. Dedicated # and [[ triggers search Issues and Docs; @ searches People and Projects.

Usage fragment · Supply the application values shown below.

```tsx
import { Editor, EditorComposer, EditorProvider } from "@revido-llc/kit/editor";
const projectSources = [
  usersSource,
  { ...docsSource, trigger: "[[" },
  { ...issuesSource, trigger: "#" },
  projectsSource,
];
<EditorProvider sources={projectSources}>
  <Editor aria-label="Project document" value={document} />
  <EditorComposer aria-label="Comment" value={draft} onSubmit={send} />
</EditorProvider>
```

### Inline images

Paste, drop or choose images with /image. This fixture uploader reports progress and resolves after 800ms; selection, alt text, caption and resize remain in the editor.

Usage fragment · Supply the application values shown below.

```tsx
import { Editor } from "@revido-llc/kit/editor";
<Editor aria-label="Description" onUploadImage={async (file, { onProgress }) => {
  const image = await storage.uploadImage(file, { onProgress });
  return { src: image.url, alt: file.name, width: image.width, height: image.height };
}} />
```

### Private media

The document keeps a durable storage path. This demo denies access and shows the neutral placeholder; your app resolves authorized paths to signed display URLs.

Usage fragment · Supply the application values shown below.

```tsx
import { Editor, EditorProvider } from "@revido-llc/kit/editor";
<EditorProvider resolveMediaSrc={(src, { kind, signal }) => storage.signAuthorizedMedia(src, { kind, signal })}>
  <Editor aria-label="Description" onUploadImage={async (file, { onProgress }) => {
    const media = await storage.uploadImage(file, { onProgress });
    return { src: media.path, displaySrc: media.signedUrl, alt: file.name };
  }} />
</EditorProvider>
// Signed display URLs stay in the session; JSON and Markdown retain media.path.
```

### Image upload failure and retry

The demo fails each file's first attempt. Its inline Retry reuses the file; Remove discards the placeholder.

Usage fragment · Supply the application values shown below.

```tsx
import { Editor } from "@revido-llc/kit/editor";
<Editor aria-label="Description" onUploadImage={async (file, { onProgress }) => {
  // Throw on failure; the editor keeps the file for Retry and Remove.
  return storage.uploadImage(file, { onProgress });
}} />
```

### Video embeds and upload

Paste a YouTube, Vimeo or Loom URL on its own line for a privacy-friendly embed. /video accepts a URL or a file when onUploadVideo is configured.

Usage fragment · Supply the application values shown below.

```tsx
import { Editor } from "@revido-llc/kit/editor";
<Editor aria-label="Description" onUploadVideo={async (file, { onProgress }) => {
  const video = await storage.uploadVideo(file, { onProgress });
  return { src: video.url, alt: file.name };
}} />
// JSON stores video nodes; derived Markdown uses a fenced video directive
// containing JSON attributes so agent edits round-trip hosted and uploaded videos.
```

### Comment composer

Shows comment composer with Editor. Use it for record descriptions, documents, and comment composers.

Usage fragment · Supply the application values shown below.

```tsx
import { EditorComposer } from "@revido-llc/kit/editor";
<EditorComposer aria-label="Comment" sources={projectSources} value={draft} onChange={({ json }) => setDraft(json)} onSubmit={send} storageKey="comment-height" footer={{ left: <InternalOnly /> }} />
```

### Chat composer with model and context

A calm empty composer with model selection and a context ring in its toolbar.

Usage fragment · Supply the application values shown below.

```tsx
import { EditorComposer } from "@revido-llc/kit/editor";
import { ModelPicker, ContextMeter } from "@revido-llc/kit";
<EditorComposer aria-label="Message" onSubmit={send} attachAction={{ onFiles: addFiles }} footer={{ left: <ModelPicker models={models} value={modelId} onChange={setModelId} />, right: <ContextMeter value={usage} label="Context used" tooltipText={usageText} /> }} />
```

### Raised page composer

A page-level composer with a Kit card shadow and a built-in send action.

Usage fragment · Supply the application values shown below.

```tsx
import { EditorComposer } from "@revido-llc/kit/editor";
<EditorComposer size="default" elevation="raised" aria-label="Message" value={draft} onChange={({ json }) => setDraft(json)} sendAction={{ onPress: send }} />
```

### Composer with attachments

The file picker and queued PDF stay with an empty message and keep send available.

Usage fragment · Supply the application values shown below.

```tsx
import { EditorComposer } from "@revido-llc/kit/editor";
<EditorComposer aria-label="Message" attachments={{ items: files, onRemove: removeFile, onRetry: retryFile }} attachAction={{ onFiles: addFiles, multiple: true }} sendAction={{ onPress: send }} />
```

### Compact record comment

Rest, focus, retained draft and dark states in a compact side panel shell.

Usage fragment · Supply the application values shown below.

```tsx
import { EditorComposer } from "@revido-llc/kit/editor";
<EditorComposer size="compact" aria-label="Comment" value={draft} onChange={({ json }) => setDraft(json)} onSubmit={send} sendAction={{ onPress: send, loading: sending }} storageKey="record-comment-height" footer={{ left: <InternalOnly /> }} />
```

### Composer with stop

While a response is running the send button becomes a stop button.

Usage fragment · Supply the application values shown below.

```tsx
import { EditorComposer } from "@revido-llc/kit/editor";
<EditorComposer size="compact" aria-label="Message" stopAction={{ onPress: () => {} }} />
```

### Read-only with identity links and anchors

Shows read-only with identity links and anchors with Editor. Use it for record descriptions, documents, and comment composers.

Runnable example

```tsx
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
```

### Email reply with fixed toolbar

Email controls and paragraph alignment, a focus ref and Cmd/Ctrl+Enter submission. The preview is the sanitized transport HTML.

Usage fragment · Supply the application values shown below.

```tsx
import { EditorComposer } from "@revido-llc/kit/editor";
import { toHtml, fromHtml, fromMarkdown } from "@revido-llc/kit/editor/codec";
<EditorComposer aria-label="Email reply" profile="email" toolbar submitShortcut="mod-enter" value={draft} onChange={({ json }) => setDraft(json)} onSubmit={(event) => send(toHtml(draft, { profile: "email" }), event.shiftKey)} />;
// Restore a received message; fromHtml throws a RangeError for input over its limits.
let restored;
try { restored = fromHtml(html); } catch (error) { if (!(error instanceof RangeError)) throw error; restored = fromMarkdown(plainText); }
```

### WhatsApp reply with literal typing

Supported WhatsApp formatting with automatic typing rules disabled. Enter remains available for newlines and Send is explicit.

Usage fragment · Supply the application values shown below.

```tsx
import { EditorComposer, type EditorHandle } from "@revido-llc/kit/editor";
import { toWhatsAppMarkup, fromWhatsAppMarkup } from "@revido-llc/kit/editor/codec";
const editor = useRef<EditorHandle>(null);
<EditorComposer ref={editor} aria-label="WhatsApp reply" profile="whatsapp-markup-literal" submitShortcut="none" value={draft} onChange={({ json }) => setDraft(json)} sendAction={{ onPress: () => send(toWhatsAppMarkup(draft)) }} />;
// Restore transport markup with fromWhatsAppMarkup(text).
```

### Portable description

A literal Markdown seed composes without application callbacks or reference sources.

Usage fragment · Supply the application values shown below.

```tsx
import { Editor } from "@revido-llc/kit/editor";
<Editor aria-label="Portable description" defaultMarkdown="Write the delivery plan here." />
```

### Composer with mentions

Type a comment and use @ to mention people or link records. Send runs a local example action.

Runnable example

```tsx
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
```

### Portable composer

Shows portable composer with Editor. Use it for record descriptions, documents, and comment composers.

Usage fragment · Supply the application values shown below.

```tsx
import { EditorComposer } from "@revido-llc/kit/editor";
<EditorComposer aria-label="Portable comment" defaultMarkdown="Please review the plan." />
```

### Portable read-only document

Shows portable read-only document with Editor. Use it for record descriptions, documents, and comment composers.

Usage fragment · Supply the application values shown below.

```tsx
import { EditorReadOnly } from "@revido-llc/kit/editor";
<EditorReadOnly value={{ type: "doc", content: [{ type: "paragraph", attrs: { blockId: "summary" }, content: [{ type: "text", text: "Delivery is ready for review." }] }] }} />
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--muted` — Role: quiet inset fill tier, visible on raised cards. Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--warning-subtle` — Soft warning tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.13 70 / 10%) / dark oklch(0.65 0.1408 70 / 18%))
- `--radius-card` — Cards and panels. (0.5rem)
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))

## Related

- [Popover](/design/components/popover.md)
- [Toolbar](/design/components/toolbar.md)
- [TextField](/design/components/text-field.md)
- [Menu](/design/components/menu.md)
- [Avatar](/design/components/avatar.md)
- [Badge](/design/components/badge.md)
- [Switch](/design/components/switch.md)

## Agent readiness

- Readiness: **agent-actionable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit/editor`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "value": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "required": [
        "type",
        "content"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "doc"
        },
        "attrs": {
          "type": "object",
          "properties": {},
          "additionalProperties": true
        },
        "content": {
          "$ref": "#/definitions/shared1"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      },
      "x-kit-codec": "richDoc"
    },
    "defaultMarkdown": {
      "type": "string",
      "description": "Initial Markdown for an uncontrolled editor; use it when no controlled value is supplied."
    },
    "variant": {
      "type": "string",
      "enum": [
        "inline",
        "document",
        "composer"
      ],
      "description": "Visual treatment for the editor; choose the variant that matches its context and emphasis."
    },
    "readOnly": {
      "type": "boolean",
      "description": "Prevent editing the editor while keeping its content visible; use it for view-only contexts."
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown before a value is entered; use it to suggest the expected editor input."
    },
    "templateHeadings": {
      "anyOf": [
        {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "heading": {
                "type": "string"
              },
              "prompt": {
                "anyOf": [
                  {
                    "type": "string"
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            },
            "required": [
              "heading"
            ],
            "additionalProperties": false
          }
        },
        {
          "type": "null"
        }
      ],
      "description": "Create-only template headings: protect their text and show a guidance line under each. Read at mount."
    },
    "sources": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "label": {
            "type": "string"
          },
          "trigger": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "boolean",
                "const": false
              }
            ],
            "description": "`false`: never offered in a menu; the source only resolves chips already saved with its id (for example a renamed type)."
          },
          "icon": {
            "x-kit": "node"
          },
          "search": {
            "$ref": "#/definitions/shared3"
          },
          "canOpen": {
            "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
            "description": "Override the menu's opening rule for this source."
          },
          "renderItem": {
            "$ref": "#/definitions/shared3"
          },
          "renderChip": {
            "$ref": "#/definitions/shared3"
          },
          "renderPreview": {
            "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
            "description": "Optional context shown in a popover when a reader activates this reference. Return null to use the usual link or label."
          },
          "href": {
            "$ref": "#/definitions/shared3"
          },
          "toMarkdown": {
            "$ref": "#/definitions/shared3"
          }
        },
        "required": [
          "id",
          "label",
          "search"
        ],
        "additionalProperties": false
      },
      "description": "Extends EditorProvider sources, overriding an existing source with the same id."
    },
    "triggerMenus": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string"
          },
          "loadingLabel": {
            "type": "string"
          },
          "errorLabel": {
            "type": "string"
          },
          "emptyAction": {
            "type": "object",
            "properties": {
              "label": {
                "type": "string"
              },
              "href": {
                "type": "string"
              }
            },
            "required": [
              "label"
            ],
            "additionalProperties": false,
            "description": "A selectable row for an empty catalogue, such as an admin setup link."
          },
          "footer": {
            "x-kit": "node"
          },
          "filters": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string"
                },
                "label": {
                  "type": "string"
                },
                "sourceIds": {
                  "type": "array",
                  "items": {
                    "type": "string"
                  },
                  "description": "Source ids included in this filter. An aggregate source receives these as ctx.types."
                },
                "typeWords": {
                  "type": "array",
                  "items": {
                    "type": "string"
                  }
                }
              },
              "required": [
                "id",
                "label",
                "sourceIds"
              ],
              "additionalProperties": false
            }
          }
        },
        "required": [
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Menu copy and optional type filters, keyed by trigger character."
    },
    "menuPlacement": {
      "type": "string",
      "enum": [
        "auto",
        "top",
        "bottom"
      ],
      "description": "Preferred toolbar placement; choose top or bottom when automatic placement is unsuitable."
    },
    "menuAnchorRef": {
      "x-kit-unsupported": "React refs point to mounted objects; wire them in the app.",
      "description": "Composer shell used as the top edge when a suggestion menu opens above it."
    },
    "slashCommands": {
      "type": "boolean",
      "description": "Keep the built-in formatting / menu in editors that use it.",
      "default": true
    },
    "commentAnchors": {
      "type": "object",
      "properties": {
        "anchors": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "from": {
                "type": "number"
              },
              "to": {
                "type": "number"
              }
            },
            "required": [
              "id",
              "from",
              "to"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "anchors"
      ],
      "additionalProperties": false,
      "description": "Comment ranges and selection callbacks; provide them when the document supports anchored discussion."
    },
    "resolveMediaSrc": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Overrides the provider's display resolver without changing saved media identities."
    },
    "extraSlashCommands": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "label": {
            "type": "string"
          },
          "keywords": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "icon": {
            "x-kit": "node"
          },
          "hint": {
            "type": "string",
            "description": "One-line explanation shown below the command label."
          },
          "shortcut": {
            "type": "string",
            "description": "Markdown insertion shortcut, displayed as a keycap."
          },
          "section": {
            "type": "string",
            "enum": [
              "Basic blocks",
              "Lists",
              "Other"
            ],
            "description": "Consumer commands join Other by default."
          },
          "run": {
            "$ref": "#/definitions/shared3"
          }
        },
        "required": [
          "id",
          "label",
          "run"
        ],
        "additionalProperties": false
      },
      "description": "Additional app-specific slash commands; provide them to extend the editor command menu."
    },
    "submitShortcut": {
      "type": "string",
      "enum": [
        "enter",
        "mod-enter",
        "none"
      ],
      "description": "Explicit composer shortcut. Shift+Enter always inserts a newline; Mod+Shift+Enter also submits in mod-enter mode."
    },
    "profile": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "email",
            "whatsapp",
            "whatsapp-markup-literal"
          ]
        },
        {
          "type": "object",
          "properties": {
            "allowedMarks": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "allowedNodes": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "inputRules": {
              "type": "boolean",
              "description": "Markdown-style typing rules. Defaults to true."
            },
            "pasteRules": {
              "type": "boolean",
              "description": "Automatic paste formatting. Defaults to inputRules."
            },
            "alignment": {
              "type": "boolean",
              "description": "Paragraph alignment controls and attributes. Defaults to true for custom profiles."
            }
          },
          "additionalProperties": false
        }
      ],
      "description": "Built-in channel or custom allowlists. Omit for the complete editor vocabulary."
    },
    "inputRules": {
      "type": "boolean",
      "description": "Override the profile's Markdown typing rules."
    },
    "toolbar": {
      "type": "boolean",
      "description": "Show a fixed, keyboard-accessible formatting toolbar. Default false."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable editing and submission while retaining the textbox for assistive technology."
    },
    "textboxClassName": {
      "type": "string",
      "description": "Applied to the contenteditable textbox; className continues to style the surface."
    },
    "textboxAttributes": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "string"
      },
      "description": "Extra DOM attributes on the textbox; Kit owns role, label, multiline and disabled state."
    },
    "submitOnModEnter": {
      "type": "boolean",
      "description": "Legacy option: also submit on Cmd/Ctrl+Enter. submitShortcut takes precedence. Default false."
    },
    "agent": {
      "type": "object",
      "properties": {
        "instanceId": {
          "type": "string"
        },
        "target": {
          "type": "object",
          "properties": {
            "record": {
              "type": "object",
              "properties": {
                "type": {
                  "type": "string"
                },
                "id": {
                  "type": "string"
                }
              },
              "required": [
                "type",
                "id"
              ],
              "additionalProperties": false
            },
            "field": {
              "type": "string"
            }
          },
          "required": [
            "record"
          ],
          "additionalProperties": false
        },
        "reviewer": {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "enum": [
                "agent",
                "user"
              ]
            },
            "id": {
              "type": "string"
            },
            "name": {
              "type": "string"
            }
          },
          "required": [
            "kind",
            "id",
            "name"
          ],
          "additionalProperties": false,
          "description": "The app provides the real person who can accept or reject an agent edit."
        }
      },
      "required": [
        "instanceId",
        "target",
        "reviewer"
      ],
      "additionalProperties": false,
      "description": "Opt into the mounted agent bridge for this app-authorized record field."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "aria-label"
  ],
  "definitions": {
    "shared2": {
      "anyOf": [
        {
          "$ref": "#/definitions/scope1paragraph"
        },
        {
          "$ref": "#/definitions/scope1heading"
        },
        {
          "$ref": "#/definitions/scope1blockquote"
        },
        {
          "$ref": "#/definitions/scope1bulletList"
        },
        {
          "$ref": "#/definitions/scope1orderedList"
        },
        {
          "$ref": "#/definitions/scope1taskList"
        },
        {
          "$ref": "#/definitions/scope1codeBlock"
        },
        {
          "$ref": "#/definitions/scope1horizontalRule"
        },
        {
          "$ref": "#/definitions/scope1table"
        },
        {
          "$ref": "#/definitions/scope1video"
        }
      ]
    },
    "shared1": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared2"
      }
    },
    "shared3": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
    },
    "shared4": {
      "type": "object",
      "properties": {
        "blockId": {
          "type": "string"
        }
      },
      "additionalProperties": true
    },
    "shared6": {
      "anyOf": [
        {
          "$ref": "#/definitions/scope1text"
        },
        {
          "$ref": "#/definitions/scope1hardBreak"
        },
        {
          "$ref": "#/definitions/scope1reference"
        },
        {
          "$ref": "#/definitions/scope1image"
        }
      ]
    },
    "shared5": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared6"
      }
    },
    "scope1paragraph": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "paragraph"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "$ref": "#/definitions/shared5"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1text": {
      "type": "object",
      "required": [
        "type",
        "text"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "text"
        },
        "text": {
          "type": "string",
          "minLength": 1
        },
        "attrs": {
          "type": "object",
          "properties": {},
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1heading": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "heading"
        },
        "attrs": {
          "type": "object",
          "properties": {
            "blockId": {
              "type": "string"
            },
            "level": {
              "type": "integer",
              "enum": [
                1,
                2,
                3,
                4,
                5,
                6
              ]
            }
          },
          "additionalProperties": true
        },
        "content": {
          "$ref": "#/definitions/shared5"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "shared7": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "type": "string"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "$ref": "#/definitions/shared1"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1blockquote": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "blockquote"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1bulletList": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "bulletList"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1listItem"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1orderedList": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "orderedList"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1listItem"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1listItem": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "listItem"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1taskList": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "taskList"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1taskItem"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1taskItem": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "taskItem"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1codeBlock": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "codeBlock"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1text"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1hardBreak": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "hardBreak"
        },
        "attrs": {
          "type": "object",
          "properties": {},
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1horizontalRule": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "horizontalRule"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1image": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "image"
        },
        "attrs": {
          "type": "object",
          "properties": {
            "src": {
              "type": "string"
            },
            "width": {
              "type": "number"
            },
            "height": {
              "type": "number"
            }
          },
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1reference": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "reference"
        },
        "attrs": {
          "type": "object",
          "properties": {
            "type": {
              "type": "string"
            },
            "id": {
              "type": "string"
            },
            "label": {
              "type": "string"
            }
          },
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1video": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "video"
        },
        "attrs": {
          "type": "object",
          "properties": {
            "blockId": {
              "type": "string"
            },
            "src": {
              "type": "string"
            },
            "width": {
              "type": "number"
            },
            "height": {
              "type": "number"
            }
          },
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1table": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "table"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1tableRow"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1tableRow": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "tableRow"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1tableHeader"
              },
              {
                "$ref": "#/definitions/scope1tableCell"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1tableHeader": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "tableHeader"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1tableCell": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "tableCell"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1mark": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "type": "string",
          "enum": [
            "bold",
            "italic",
            "underline",
            "strike",
            "code",
            "link",
            "highlight",
            "commentAnchor",
            "textStyle"
          ]
        },
        "attrs": {
          "type": "object",
          "additionalProperties": true
        }
      }
    }
  }
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "type": "object",
      "properties": {
        "json": {
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "const": "doc"
            },
            "content": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "type": {
                    "type": "string"
                  },
                  "attrs": {
                    "type": "object",
                    "properties": {},
                    "additionalProperties": {
                      "x-kit-unsupported": "unknown has no JSON value contract."
                    }
                  },
                  "content": {
                    "x-kit-unsupported": "Recursive type requires a bounded app schema."
                  },
                  "text": {
                    "type": "string"
                  },
                  "marks": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "type": {
                          "type": "string"
                        },
                        "attrs": {
                          "type": "object",
                          "properties": {},
                          "additionalProperties": {
                            "x-kit-unsupported": "unknown has no JSON value contract."
                          }
                        }
                      },
                      "required": [
                        "type"
                      ],
                      "additionalProperties": false
                    }
                  }
                },
                "required": [
                  "type"
                ],
                "additionalProperties": false
              }
            }
          },
          "required": [
            "type",
            "content"
          ],
          "additionalProperties": false
        },
        "markdown": {
          "type": "string"
        }
      },
      "required": [
        "json",
        "markdown"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onUploadImage",
    "payload": {
      "type": "object",
      "properties": {
        "file": {
          "x-kit-unsupported": "File is a runtime object, not a JSON object."
        },
        "ctx": {
          "x-kit-unsupported": "{ onProgress: (progress: number) => void; } has no expressible JSON fields."
        }
      },
      "required": [
        "file",
        "ctx"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onUploadVideo",
    "payload": {
      "type": "object",
      "properties": {
        "file": {
          "x-kit-unsupported": "File is a runtime object, not a JSON object."
        },
        "ctx": {
          "x-kit-unsupported": "{ onProgress: (progress: number) => void; } has no expressible JSON fields."
        }
      },
      "required": [
        "file",
        "ctx"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onSubmit",
    "payload": {
      "x-kit-unsupported": "KeyboardEvent contains browser objects; bind the event in the app."
    }
  },
  {
    "name": "onPaste",
    "payload": {
      "x-kit-unsupported": "ClipboardEvent contains browser objects; bind the event in the app."
    }
  }
]
```

### Agent actions

```json
[
  {
    "name": "editor.insert",
    "args": {
      "type": "object",
      "properties": {
        "at": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "end"
                }
              },
              "required": [
                "type"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "selection"
                }
              },
              "required": [
                "type"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "block"
                },
                "blockId": {
                  "type": "string",
                  "minLength": 1
                },
                "quote": {
                  "type": "string",
                  "minLength": 1
                },
                "placement": {
                  "enum": [
                    "before",
                    "after"
                  ]
                }
              },
              "required": [
                "type",
                "blockId"
              ],
              "additionalProperties": false
            }
          ]
        },
        "content": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "markdown": {
                  "type": "string",
                  "x-kit-codec": "markdown"
                }
              },
              "required": [
                "markdown"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "json": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "type": "object",
                  "required": [
                    "type",
                    "content"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "type": {
                      "const": "doc"
                    },
                    "attrs": {
                      "type": "object",
                      "properties": {},
                      "additionalProperties": true
                    },
                    "content": {
                      "$ref": "#/definitions/shared1"
                    },
                    "marks": {
                      "type": "array",
                      "items": {
                        "$ref": "#/definitions/scope1mark"
                      }
                    }
                  },
                  "x-kit-codec": "richDoc"
                }
              },
              "required": [
                "json"
              ],
              "additionalProperties": false
            }
          ]
        },
        "stream": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "minLength": 1
            },
            "complete": {
              "type": "boolean"
            }
          },
          "required": [
            "id"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "at",
        "content"
      ],
      "additionalProperties": false,
      "definitions": {
        "shared2": {
          "anyOf": [
            {
              "$ref": "#/definitions/scope1paragraph"
            },
            {
              "$ref": "#/definitions/scope1heading"
            },
            {
              "$ref": "#/definitions/scope1blockquote"
            },
            {
              "$ref": "#/definitions/scope1bulletList"
            },
            {
              "$ref": "#/definitions/scope1orderedList"
            },
            {
              "$ref": "#/definitions/scope1taskList"
            },
            {
              "$ref": "#/definitions/scope1codeBlock"
            },
            {
              "$ref": "#/definitions/scope1horizontalRule"
            },
            {
              "$ref": "#/definitions/scope1table"
            },
            {
              "$ref": "#/definitions/scope1video"
            }
          ]
        },
        "shared1": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/shared2"
          }
        },
        "shared3": {
          "type": "object",
          "properties": {
            "blockId": {
              "type": "string"
            }
          },
          "additionalProperties": true
        },
        "shared5": {
          "anyOf": [
            {
              "$ref": "#/definitions/scope1text"
            },
            {
              "$ref": "#/definitions/scope1hardBreak"
            },
            {
              "$ref": "#/definitions/scope1reference"
            },
            {
              "$ref": "#/definitions/scope1image"
            }
          ]
        },
        "shared4": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/shared5"
          }
        },
        "scope1paragraph": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "paragraph"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "$ref": "#/definitions/shared4"
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1text": {
          "type": "object",
          "required": [
            "type",
            "text"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "text"
            },
            "text": {
              "type": "string",
              "minLength": 1
            },
            "attrs": {
              "type": "object",
              "properties": {},
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1heading": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "heading"
            },
            "attrs": {
              "type": "object",
              "properties": {
                "blockId": {
                  "type": "string"
                },
                "level": {
                  "type": "integer",
                  "enum": [
                    1,
                    2,
                    3,
                    4,
                    5,
                    6
                  ]
                }
              },
              "additionalProperties": true
            },
            "content": {
              "$ref": "#/definitions/shared4"
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "shared6": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "type": "string"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "$ref": "#/definitions/shared1"
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1blockquote": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "blockquote"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1bulletList": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "bulletList"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1listItem"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1orderedList": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "orderedList"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1listItem"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1listItem": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "listItem"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1taskList": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "taskList"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1taskItem"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1taskItem": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "taskItem"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1codeBlock": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "codeBlock"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1text"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1hardBreak": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "hardBreak"
            },
            "attrs": {
              "type": "object",
              "properties": {},
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1horizontalRule": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "horizontalRule"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1image": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "image"
            },
            "attrs": {
              "type": "object",
              "properties": {
                "src": {
                  "type": "string"
                },
                "width": {
                  "type": "number"
                },
                "height": {
                  "type": "number"
                }
              },
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1reference": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "reference"
            },
            "attrs": {
              "type": "object",
              "properties": {
                "type": {
                  "type": "string"
                },
                "id": {
                  "type": "string"
                },
                "label": {
                  "type": "string"
                }
              },
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1video": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "video"
            },
            "attrs": {
              "type": "object",
              "properties": {
                "blockId": {
                  "type": "string"
                },
                "src": {
                  "type": "string"
                },
                "width": {
                  "type": "number"
                },
                "height": {
                  "type": "number"
                }
              },
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1table": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "table"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1tableRow"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1tableRow": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "tableRow"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1tableHeader"
                  },
                  {
                    "$ref": "#/definitions/scope1tableCell"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1tableHeader": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "tableHeader"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1tableCell": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "tableCell"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1mark": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "type": "string",
              "enum": [
                "bold",
                "italic",
                "underline",
                "strike",
                "code",
                "link",
                "highlight",
                "commentAnchor",
                "textStyle"
              ]
            },
            "attrs": {
              "type": "object",
              "additionalProperties": true
            }
          }
        }
      }
    },
    "kind": "data",
    "risk": "medium",
    "reversible": true,
    "describe": "Insert Markdown or canonical JSON at a block ID (optional quote), selection or end. Stream IDs collect Markdown chunks until complete; typing collisions become proposals."
  },
  {
    "name": "editor.replaceRange",
    "args": {
      "type": "object",
      "properties": {
        "blockId": {
          "type": "string",
          "minLength": 1
        },
        "quote": {
          "type": "string",
          "minLength": 1
        },
        "content": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "markdown": {
                  "type": "string",
                  "x-kit-codec": "markdown"
                }
              },
              "required": [
                "markdown"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "json": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "type": "object",
                  "required": [
                    "type",
                    "content"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "type": {
                      "const": "doc"
                    },
                    "attrs": {
                      "type": "object",
                      "properties": {},
                      "additionalProperties": true
                    },
                    "content": {
                      "$ref": "#/definitions/shared1"
                    },
                    "marks": {
                      "type": "array",
                      "items": {
                        "$ref": "#/definitions/scope1mark"
                      }
                    }
                  },
                  "x-kit-codec": "richDoc"
                }
              },
              "required": [
                "json"
              ],
              "additionalProperties": false
            }
          ]
        }
      },
      "required": [
        "blockId",
        "quote",
        "content"
      ],
      "additionalProperties": false,
      "definitions": {
        "shared2": {
          "anyOf": [
            {
              "$ref": "#/definitions/scope1paragraph"
            },
            {
              "$ref": "#/definitions/scope1heading"
            },
            {
              "$ref": "#/definitions/scope1blockquote"
            },
            {
              "$ref": "#/definitions/scope1bulletList"
            },
            {
              "$ref": "#/definitions/scope1orderedList"
            },
            {
              "$ref": "#/definitions/scope1taskList"
            },
            {
              "$ref": "#/definitions/scope1codeBlock"
            },
            {
              "$ref": "#/definitions/scope1horizontalRule"
            },
            {
              "$ref": "#/definitions/scope1table"
            },
            {
              "$ref": "#/definitions/scope1video"
            }
          ]
        },
        "shared1": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/shared2"
          }
        },
        "shared3": {
          "type": "object",
          "properties": {
            "blockId": {
              "type": "string"
            }
          },
          "additionalProperties": true
        },
        "shared5": {
          "anyOf": [
            {
              "$ref": "#/definitions/scope1text"
            },
            {
              "$ref": "#/definitions/scope1hardBreak"
            },
            {
              "$ref": "#/definitions/scope1reference"
            },
            {
              "$ref": "#/definitions/scope1image"
            }
          ]
        },
        "shared4": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/shared5"
          }
        },
        "scope1paragraph": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "paragraph"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "$ref": "#/definitions/shared4"
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1text": {
          "type": "object",
          "required": [
            "type",
            "text"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "text"
            },
            "text": {
              "type": "string",
              "minLength": 1
            },
            "attrs": {
              "type": "object",
              "properties": {},
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1heading": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "heading"
            },
            "attrs": {
              "type": "object",
              "properties": {
                "blockId": {
                  "type": "string"
                },
                "level": {
                  "type": "integer",
                  "enum": [
                    1,
                    2,
                    3,
                    4,
                    5,
                    6
                  ]
                }
              },
              "additionalProperties": true
            },
            "content": {
              "$ref": "#/definitions/shared4"
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "shared6": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "type": "string"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "$ref": "#/definitions/shared1"
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1blockquote": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "blockquote"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1bulletList": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "bulletList"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1listItem"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1orderedList": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "orderedList"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1listItem"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1listItem": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "listItem"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1taskList": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "taskList"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1taskItem"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1taskItem": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "taskItem"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1codeBlock": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "codeBlock"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1text"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1hardBreak": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "hardBreak"
            },
            "attrs": {
              "type": "object",
              "properties": {},
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1horizontalRule": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "horizontalRule"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1image": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "image"
            },
            "attrs": {
              "type": "object",
              "properties": {
                "src": {
                  "type": "string"
                },
                "width": {
                  "type": "number"
                },
                "height": {
                  "type": "number"
                }
              },
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1reference": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "reference"
            },
            "attrs": {
              "type": "object",
              "properties": {
                "type": {
                  "type": "string"
                },
                "id": {
                  "type": "string"
                },
                "label": {
                  "type": "string"
                }
              },
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1video": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "video"
            },
            "attrs": {
              "type": "object",
              "properties": {
                "blockId": {
                  "type": "string"
                },
                "src": {
                  "type": "string"
                },
                "width": {
                  "type": "number"
                },
                "height": {
                  "type": "number"
                }
              },
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1table": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "table"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1tableRow"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1tableRow": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "tableRow"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1tableHeader"
                  },
                  {
                    "$ref": "#/definitions/scope1tableCell"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1tableHeader": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "tableHeader"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1tableCell": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "tableCell"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1mark": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "type": "string",
              "enum": [
                "bold",
                "italic",
                "underline",
                "strike",
                "code",
                "link",
                "highlight",
                "commentAnchor",
                "textStyle"
              ]
            },
            "attrs": {
              "type": "object",
              "additionalProperties": true
            }
          }
        }
      }
    },
    "kind": "data",
    "risk": "high",
    "reversible": true,
    "describe": "Replace the quoted text in an identified block. Missing anchors append a proposal; typing collisions preserve human text."
  },
  {
    "name": "editor.appendSection",
    "args": {
      "type": "object",
      "properties": {
        "content": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "markdown": {
                  "type": "string",
                  "x-kit-codec": "markdown"
                }
              },
              "required": [
                "markdown"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "json": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "type": "object",
                  "required": [
                    "type",
                    "content"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "type": {
                      "const": "doc"
                    },
                    "attrs": {
                      "type": "object",
                      "properties": {},
                      "additionalProperties": true
                    },
                    "content": {
                      "$ref": "#/definitions/shared1"
                    },
                    "marks": {
                      "type": "array",
                      "items": {
                        "$ref": "#/definitions/scope1mark"
                      }
                    }
                  },
                  "x-kit-codec": "richDoc"
                }
              },
              "required": [
                "json"
              ],
              "additionalProperties": false
            }
          ]
        }
      },
      "required": [
        "content"
      ],
      "additionalProperties": false,
      "definitions": {
        "shared2": {
          "anyOf": [
            {
              "$ref": "#/definitions/scope1paragraph"
            },
            {
              "$ref": "#/definitions/scope1heading"
            },
            {
              "$ref": "#/definitions/scope1blockquote"
            },
            {
              "$ref": "#/definitions/scope1bulletList"
            },
            {
              "$ref": "#/definitions/scope1orderedList"
            },
            {
              "$ref": "#/definitions/scope1taskList"
            },
            {
              "$ref": "#/definitions/scope1codeBlock"
            },
            {
              "$ref": "#/definitions/scope1horizontalRule"
            },
            {
              "$ref": "#/definitions/scope1table"
            },
            {
              "$ref": "#/definitions/scope1video"
            }
          ]
        },
        "shared1": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/shared2"
          }
        },
        "shared3": {
          "type": "object",
          "properties": {
            "blockId": {
              "type": "string"
            }
          },
          "additionalProperties": true
        },
        "shared5": {
          "anyOf": [
            {
              "$ref": "#/definitions/scope1text"
            },
            {
              "$ref": "#/definitions/scope1hardBreak"
            },
            {
              "$ref": "#/definitions/scope1reference"
            },
            {
              "$ref": "#/definitions/scope1image"
            }
          ]
        },
        "shared4": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/shared5"
          }
        },
        "scope1paragraph": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "paragraph"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "$ref": "#/definitions/shared4"
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1text": {
          "type": "object",
          "required": [
            "type",
            "text"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "text"
            },
            "text": {
              "type": "string",
              "minLength": 1
            },
            "attrs": {
              "type": "object",
              "properties": {},
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1heading": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "heading"
            },
            "attrs": {
              "type": "object",
              "properties": {
                "blockId": {
                  "type": "string"
                },
                "level": {
                  "type": "integer",
                  "enum": [
                    1,
                    2,
                    3,
                    4,
                    5,
                    6
                  ]
                }
              },
              "additionalProperties": true
            },
            "content": {
              "$ref": "#/definitions/shared4"
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "shared6": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "type": "string"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "$ref": "#/definitions/shared1"
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1blockquote": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "blockquote"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1bulletList": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "bulletList"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1listItem"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1orderedList": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "orderedList"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1listItem"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1listItem": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "listItem"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1taskList": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "taskList"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1taskItem"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1taskItem": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "taskItem"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1codeBlock": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "codeBlock"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1text"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1hardBreak": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "hardBreak"
            },
            "attrs": {
              "type": "object",
              "properties": {},
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1horizontalRule": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "horizontalRule"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1image": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "image"
            },
            "attrs": {
              "type": "object",
              "properties": {
                "src": {
                  "type": "string"
                },
                "width": {
                  "type": "number"
                },
                "height": {
                  "type": "number"
                }
              },
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1reference": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "reference"
            },
            "attrs": {
              "type": "object",
              "properties": {
                "type": {
                  "type": "string"
                },
                "id": {
                  "type": "string"
                },
                "label": {
                  "type": "string"
                }
              },
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1video": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "video"
            },
            "attrs": {
              "type": "object",
              "properties": {
                "blockId": {
                  "type": "string"
                },
                "src": {
                  "type": "string"
                },
                "width": {
                  "type": "number"
                },
                "height": {
                  "type": "number"
                }
              },
              "additionalProperties": true
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1table": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "table"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1tableRow"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1tableRow": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "const": "tableRow"
            },
            "attrs": {
              "$ref": "#/definitions/shared3"
            },
            "content": {
              "type": "array",
              "items": {
                "anyOf": [
                  {
                    "$ref": "#/definitions/scope1tableHeader"
                  },
                  {
                    "$ref": "#/definitions/scope1tableCell"
                  }
                ]
              }
            },
            "marks": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/scope1mark"
              }
            }
          }
        },
        "scope1tableHeader": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "tableHeader"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1tableCell": {
          "allOf": [
            {
              "$ref": "#/definitions/shared6"
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "const": "tableCell"
                }
              },
              "additionalProperties": true
            }
          ]
        },
        "scope1mark": {
          "type": "object",
          "required": [
            "type"
          ],
          "additionalProperties": false,
          "properties": {
            "type": {
              "type": "string",
              "enum": [
                "bold",
                "italic",
                "underline",
                "strike",
                "code",
                "link",
                "highlight",
                "commentAnchor",
                "textStyle"
              ]
            },
            "attrs": {
              "type": "object",
              "additionalProperties": true
            }
          }
        }
      }
    },
    "kind": "data",
    "risk": "medium",
    "reversible": true,
    "describe": "Append a section from Markdown or canonical JSON at the document end."
  },
  {
    "name": "editor.commentOnRange",
    "args": {
      "type": "object",
      "properties": {
        "blockId": {
          "type": "string",
          "minLength": 1
        },
        "quote": {
          "type": "string",
          "minLength": 1
        },
        "comment": {
          "type": "string",
          "minLength": 1
        }
      },
      "required": [
        "blockId",
        "quote",
        "comment"
      ],
      "additionalProperties": false
    },
    "kind": "data",
    "risk": "low",
    "reversible": true,
    "describe": "Send an anchored comment to the application's comment callback after policy or human review."
  }
]
```

Commands validate shape only. The app authorizes and persists them; destructive actions always require a person.

## Candidates

- `editor/delivery-brief` — Edit a Markdown document with task items and a formatting menu.
- `editor/portable-description` — A literal Markdown seed composes without application callbacks or reference sources.

## Unsupported props

- `onChange.payload.json.content[].attrs.*` — unknown has no JSON value contract.
- `onChange.payload.json.content[].content` — Recursive type requires a bounded app schema.
- `onChange.payload.json.content[].marks[].attrs.*` — unknown has no JSON value contract.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `sources[].search` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].canOpen` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderItem` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderChip` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderPreview` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].href` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].toMarkdown` — Function/render prop requires application code; it is not a literal or binding.
- `triggerMenus.*.emptyAction.onAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `menuAnchorRef` — React refs point to mounted objects; wire them in the app.
- `commentAnchors.onCommentSelection` — Event handlers are not settable props; use component events/actions with an app binding.
- `commentAnchors.onAnchorClick` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadImage.file` — File is a runtime object, not a JSON object.
- `onUploadImage.ctx.onProgress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadImage.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadImage` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadVideo.file` — File is a runtime object, not a JSON object.
- `onUploadVideo.ctx.onProgress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadVideo.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadVideo` — Event handlers are not settable props; use component events/actions with an app binding.
- `resolveMediaSrc` — Function/render prop requires application code; it is not a literal or binding.
- `extraSlashCommands[].run` — Function/render prop requires application code; it is not a literal or binding.
- `onSubmit.payload` — KeyboardEvent contains browser objects; bind the event in the app.
- `onSubmit` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPaste.payload` — ClipboardEvent contains browser objects; bind the event in the app.
- `onPaste` — Event handlers are not settable props; use component events/actions with an app binding.
- `agent.onComment` — Event handlers are not settable props; use component events/actions with an app binding.
- `agent.onProposalDecision` — Event handlers are not settable props; use component events/actions with an app binding.
