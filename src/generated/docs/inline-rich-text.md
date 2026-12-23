# InlineRichText

> Render links and bold in one short string while keeping other syntax literal.

- Status: **beta**
- Category: Data display
- Import: `import { InlineRichText } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/inline-rich-text

One short model- or user-written value with links and bold. Use in table cells,
fields and rows; multi-paragraph content belongs in Prose, and known URLs use Link.
Renders React nodes only and never interprets input as HTML.

## When to use

- A table cell, field value or list row contains user- or model-written links and bold.

## When not to use

- Multi-paragraph or rendered Markdown uses Prose.
- A known URL uses Link.

## Keyboard

- Tab — focus each link
- Enter — follow the focused link

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `string` |  | The text. Anything that is not a link or bold is rendered literally. |
| `linkVariant` | `"default" \| "subtle"` | `"default"` | Passed to every `Link`. |
| `resolveHref` | `((url: string) => string)` |  | Map a link's URL before rendering. Return an in-app path to keep navigation inside the app (through the Kit router); return nothing to keep the URL as written. The text is written by a model or a user, so map only URLs whose origin you trust. A result is used only if it is a path with one leading slash or an http(s) URL; anything else (`//host`, `javascript:`) is ignored and the original URL is kept. |

## Examples

### Link and bold

Short record links stay together and bold adds emphasis without collapsing the words around them.

Usage fragment · Supply the application values shown below.

```tsx
<InlineRichText>{"Milestone [M-9002](https://x.test/milestones/M-9002) is **on track** for Friday's release."}</InlineRichText>
```

### Unsupported markup stays text

Unsupported Markdown and HTML-like text remain ordinary text.

Usage fragment · Supply the application values shown below.

```tsx
<InlineRichText>{"~25–28% complete · 1. Core · <b>html</b>"}</InlineRichText>
```

### In-app links

Resolve a URL to a local path for Kit router navigation.

Usage fragment · Supply the application values shown below.

```tsx
// Map only your own origin; a model or a user wrote this text.
<InlineRichText resolveHref={(url) => { const target = new URL(url); return target.origin === APP_ORIGIN ? target.pathname + target.search + target.hash : undefined; }}>{"[D-1](https://x.test/dash/deals/D-1)"}</InlineRichText>
```

### In a table cell

A column cell renderer can turn written values into safe React nodes.

Usage fragment · Supply the application values shown below.

```tsx
type Task = { id: string; project: string; status: string };
const tasks: Task[] = [
  { id: "d-1", project: "[D-1](https://x.test/dash/deals/D-1)", status: "**on_track**" },
  { id: "d-2", project: "[D-2](https://x.test/dash/deals/D-2)", status: "Review next week" },
];
const helper = createDataTableColumnHelper<Task>();
const columns = helper.columns([
  helper.accessor("project", { header: "Project", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
  helper.accessor("status", { header: "Status", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
]);
<DataTable aria-label="Project health" data={tasks} columns={columns} />
```

## Tokens

- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [Link](https://kit.revido.co/components/link.md)
- [Prose](https://kit.revido.co/components/prose.md)
- [DataTable](https://kit.revido.co/components/data-table.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "type": "string",
      "description": "The text. Anything that is not a link or bold is rendered literally."
    },
    "resolveHref": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Map a link's URL before rendering. Return an in-app path to keep navigation inside the app (through the Kit router); return nothing to keep the URL as written.\nThe text is written by a model or a user, so map only URLs whose origin you trust. A result is used only if it is a path with one leading slash or an http(s) URL; anything else (`//host`, `javascript:`) is ignored and the original URL is kept."
    },
    "linkVariant": {
      "type": "string",
      "enum": [
        "default",
        "subtle"
      ],
      "description": "Passed to every `Link`.",
      "default": "default"
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

## Candidates

- `inline-rich-text/link-and-bold` — Short record links stay together and bold adds emphasis without collapsing the words around them.
- `inline-rich-text/unsupported-markup-stays-text` — Unsupported Markdown and HTML-like text remain ordinary text.

## Unsupported props

- `resolveHref` — Function/render prop requires application code; it is not a literal or binding.
