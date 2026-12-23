# Prose

> Typography for rendered rich text in documents and conversation replies.

- Status: **beta**
- Category: Data display
- Import: `import { Prose } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/prose

Typography for rendered rich text in answers, documents and release notes. Use
for multi-element content; a single line needs no Prose, and editable text uses the Kit editor.
The Kit does not parse Markdown or sanitise HTML. Pass React children, or HTML you have already sanitised through `dangerouslySetInnerHTML`.

## When to use

- An assistant answer, document body or release note has headings, lists and other HTML elements.
- Prose owns its vertical rhythm with a flex gap; headings and blocks use padding for extra space, so child elements need no margins.

## When not to use

- Editable text uses the Kit editor (`@revido/kit/editor`).
- A single line of text needs no Prose.

## Keyboard

- Prose is read in document order; embedded links retain standard Tab and Enter behavior.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `density` | `"default" \| "compact"` | `"default"` | `default` is document scale, the same as the Kit editor. `compact` is conversation scale: headings step down so a reply never outshouts the page title. |
| `lead` | `boolean` | `false` | Enlarge the first direct child paragraph of a final answer. Apply only when the consuming transcript identifies that message as its final answer. |
| `measure` | `"full" \| "readable"` | `"full"` | `readable` limits line length to about 65 characters; use it for assistant replies on wide pages. `full` keeps the available width. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Document

Document scale for headings, links, inline code, lists and quotations.

Usage fragment · Supply the application values shown below.

```tsx
<Prose><h1>Release notes</h1><p>Read the <a href="https://example.com/guide">guide</a> before running <code>pnpm update</code>.</p><ul><li>Improved search</li><li>Faster reports</li></ul><blockquote>Changes are available to all teams.</blockquote></Prose>
```

### Conversation reply

A final answer starts with a lead, then a heading, list and framed five-column module table in the conversation body.

Usage fragment · Supply the application values shown below.

```tsx
<Prose density="compact"><h2>Delivery status</h2><p>The work is on track.</p><ul><li>Design approved</li><li>QA scheduled</li></ul><table><tbody><tr><th>Item</th><th>Owner</th></tr><tr><td>Review</td><td>Ada</td></tr></tbody></table></Prose>
```

### Readable measure

Limit long assistant paragraphs on wide pages while adjacent cards and tables can fill the message width.

Usage fragment · Supply the application values shown below.

```tsx
<Prose density="compact" measure="readable"><h2>Review summary</h2><p>{summary}</p></Prose>
```

### Already-sanitised HTML

Use DOM HTML props only with content sanitised before it reaches Prose.

Usage fragment · Supply the application values shown below.

```tsx
<Prose dangerouslySetInnerHTML={{ __html: sanitisedHtml }} />
```

### Wide six-column reply table

A six-column table wraps cells inside the body frame; the page itself does not gain horizontal scroll.

Usage fragment · Supply the application values shown below.

```tsx
<Prose density="compact" measure="full"><p>Six signals for the current module review:</p><table>{rows}</table></Prose>
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--radius-card` — Cards and panels. (0.5rem)

## Related

- [Message](https://kit.revido.co/components/message.md)
- [InlineRichText](https://kit.revido.co/components/inline-rich-text.md)
- [Link](https://kit.revido.co/components/link.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "density": {
      "type": "string",
      "enum": [
        "default",
        "compact"
      ],
      "description": "`default` is document scale, the same as the Kit editor. `compact` is conversation scale: headings step down so a reply never outshouts the page title.",
      "default": "default"
    },
    "measure": {
      "type": "string",
      "enum": [
        "full",
        "readable"
      ],
      "description": "`readable` limits line length to about 65 characters; use it for assistant replies on wide pages. `full` keeps the available width.",
      "default": "full"
    },
    "lead": {
      "type": "boolean",
      "description": "Enlarge the first direct child paragraph of a final answer. Apply only when the consuming transcript identifies that message as its final answer.",
      "default": false
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `prose/document` — Document scale for headings, links, inline code, lists and quotations. (documented: Element h1 is outside the Kit catalog.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
