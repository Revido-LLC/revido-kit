# Editor

> Selection formatting and / commands with canonical JSON and portable derived Markdown; no fixed toolbar.

- Status: **beta**
- Category: Forms
- Import: `import { Editor, EditorComposer, EditorReadOnly } from "@revido-llc/kit/editor";`
- Live docs: /design/components/editor

Rich text with selection formatting and / commands. The resting editor has no toolbar.

## When to use

- Record descriptions, documents, and comment composers.
- Use value JSON for saved records; defaultMarkdown loads legacy records. onChange emits both; servers re-derive Markdown from validated JSON.
- Import from @revido-llc/kit/editor and install its optional TipTap 3.30.5 peers.

## When not to use

- Single-line names (TextField or EditableTitle).
- Editing the JSON and Markdown independently: JSON preserves mention identities, media, marks and anchors; Markdown serves integrations, search, email and diffs.

## Keyboard

- ⌘B / ⌘I / ⌘U / ⌘⇧X — formatting
- ⌘K — inline link field
- ⌘E — code
- ⌥F10 — focus the format bar
- / — insert block; @ — mention; [[ — link a document
- Arrow keys / Enter / Escape — choose or dismiss suggestions
- Composer Enter — send; Shift+Enter — new line
- Resize handle ↑ / ↓ — 16px; Home / End — minimum / maximum

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  |  |
| `className` | `string` |  |  |
| `commentAnchors` | `{ anchors: { id: string; from: number; to: number; }[]; onCommentSelection?: ((anchor: { from: number; to: number; text: string; }) => void); onAnchorClick?:…` |  |  |
| `defaultMarkdown` | `string` |  |  |
| `extraSlashCommands` | `SlashCommand[]` |  |  |
| `mentionProvider` | `((query: string) => Promise<MentionItem[]>)` |  |  |
| `onChange` | `((value: { json: RichDoc; markdown: string; }) => void)` |  |  |
| `onSubmit` | `(() => void)` |  |  |
| `onUploadImage` | `((file: File) => Promise<string>)` |  |  |
| `placeholder` | `string` |  |  |
| `readOnly` | `boolean` |  |  |
| `value` | `RichDoc` |  |  |
| `variant` | `"inline" \| "document" \| "composer"` |  |  |
| `wikilinks` | `{ search: (query: string) => Promise<{ id: string; title: string; }[]>; }` |  |  |

## Examples

### Descriptions and documents

```tsx
import { Editor } from "@revido-llc/kit/editor";
<Editor aria-label="Description" defaultMarkdown={legacyMarkdown} onChange={({ json, markdown }) => save({ json, markdown })} />
```

### Comment composer

```tsx
import { EditorComposer } from "@revido-llc/kit/editor";
<EditorComposer aria-label="Comment" value={draft} onChange={({ json }) => setDraft(json)} onSubmit={send} storageKey="comment-height" footer={{ left: <InternalOnly />, right: <Send /> }} />
```

### Read-only with identity links and anchors

```tsx
import { EditorReadOnly } from "@revido-llc/kit/editor";
<EditorReadOnly value={record.description_json} markdown={record.description} />
```

## Tokens

- `--foreground` — Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--warning-subtle` — Soft warning tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.13 70 / 10%) / dark oklch(0.65 0.1408 70 / 18%))
- `--radius-card` — Cards and panels. (0.5rem)
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))

## Related

- [Popover](/design/components/popover.md)
- [Toolbar](/design/components/toolbar.md)
- TextField (not in the Kit yet)
- [Menu](/design/components/menu.md)
