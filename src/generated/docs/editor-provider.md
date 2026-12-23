# EditorProvider

> Configure reference search, chip rendering and navigation once for an app or project.

- Status: **beta**
- Category: Forms
- Import: `import { EditorProvider } from "@revido/kit/editor";`
- Live docs: https://kit.revido.co/components/editor-provider

Configure reference search, chip rendering and navigation once for an app or project.

## When to use

- Use EditorProvider in Editor.

## When not to use

- Use Editor for the full pattern.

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
| `children` (required) | `ReactNode` |  | Content rendered inside the editor provider; provide it when composing its body or slots. |
| `resolveMediaSrc` | `MediaSrcResolver` |  | Resolver for private media URLs in editor provider; provide it when stored paths need signed display URLs. |
| `sources` | `ReferenceSource<unknown>[]` | `emptySources` | Reference sources available to editor provider; provide them when mentions or linked records can be inserted. |

## Examples

### Per-project setup

Share one registry across a project's document and comment editors. Dedicated # and [[ triggers search Issues and Docs; @ searches People and Projects.

Usage fragment · Supply the application values shown below.

```tsx
import { Editor, EditorComposer, EditorProvider } from "@revido/kit/editor";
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

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--muted` — Role: quiet inset fill tier, visible on raised cards. Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--warning-subtle` — Soft warning tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.13 70 / 10%) / dark oklch(0.65 0.1408 70 / 18%))
- `--radius-card` — Cards and panels. (0.5rem)
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))

## Related

- [Popover](https://kit.revido.co/components/popover.md)
- [Toolbar](https://kit.revido.co/components/toolbar.md)
- [TextField](https://kit.revido.co/components/text-field.md)
- [Menu](https://kit.revido.co/components/menu.md)
- [Avatar](https://kit.revido.co/components/avatar.md)
- [Badge](https://kit.revido.co/components/badge.md)
- [Switch](https://kit.revido.co/components/switch.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit/editor`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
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
            "$ref": "#/definitions/shared1"
          },
          "canOpen": {
            "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
            "description": "Override the menu's opening rule for this source."
          },
          "renderItem": {
            "$ref": "#/definitions/shared1"
          },
          "renderChip": {
            "$ref": "#/definitions/shared1"
          },
          "renderPreview": {
            "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
            "description": "Optional context shown in a popover when a reader activates this reference. Return null to use the usual link or label."
          },
          "href": {
            "$ref": "#/definitions/shared1"
          },
          "toMarkdown": {
            "$ref": "#/definitions/shared1"
          }
        },
        "required": [
          "id",
          "label",
          "search"
        ],
        "additionalProperties": false
      },
      "description": "Reference sources available to editor provider; provide them when mentions or linked records can be inserted."
    },
    "resolveMediaSrc": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Resolver for private media URLs in editor provider; provide it when stored paths need signed display URLs."
    },
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the editor provider; provide it when composing its body or slots."
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ],
  "definitions": {
    "shared1": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
    }
  }
}
```

## Candidates

- `editor-provider/delivery-brief` — Edit a Markdown document with task items and a formatting menu. (documented: Parent example does not contain EditorProvider.)

## Unsupported props

- `sources[].search` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].canOpen` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderItem` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderChip` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderPreview` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].href` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].toMarkdown` — Function/render prop requires application code; it is not a literal or binding.
- `resolveMediaSrc` — Function/render prop requires application code; it is not a literal or binding.
