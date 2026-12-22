# Reveal

> CSS-only entrance for server-rendered content. Content becomes visible even when JavaScript does not run.

- Status: **stable**
- Category: Feedback
- Import: `import { Reveal } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/reveal

A CSS-only entrance. Server-rendered content becomes visible without hydration.

## When to use

- Introducing page content that should gently enter after first paint.

## When not to use

- Hover affordances or content whose visibility depends on interaction.

## Keyboard

- Reveal adds no focus stop; interactive children retain their own keyboard behavior.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `as` | `ElementType` | `"div"` | Element type rendered by reveal; choose it when semantic HTML needs a different tag. |
| `children` | `ReactNode` |  | Content rendered inside the reveal; provide it when composing its body or slots. |
| `delay` | `string` |  | CSS entrance delay; use with `animate-enter-stagger` on a parent for a sequence. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Direct utility

Use the CSS class when no wrapper component is needed.

Usage fragment · Supply the application values shown below.

```tsx
<p className="animate-enter">Ready to read</p>
```

### Staggered cards

The stagger variable sets a small delay between CSS entrances.

Usage fragment · Supply the application values shown below.

```tsx
<div className="animate-enter-stagger"><Reveal>First</Reveal><Reveal>Second</Reveal></div>
```

## Tokens

- `--duration-base` — Menus, popovers, tab indicators. (180ms)
- `--ease-emphasized` — Entering surfaces. (cubic-bezier(0.3, 0, 0, 1))

## Related

- [Skeleton](https://kit.revido.co/components/skeleton.md)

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
    "as": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "a",
            "abbr",
            "address",
            "animate",
            "animateMotion",
            "animateTransform",
            "area",
            "article",
            "aside",
            "audio",
            "b",
            "base",
            "bdi",
            "bdo",
            "big",
            "blockquote",
            "body",
            "br",
            "button",
            "canvas",
            "caption",
            "center",
            "circle",
            "cite",
            "clipPath",
            "code",
            "col",
            "colgroup",
            "data",
            "datalist",
            "dd",
            "defs",
            "del",
            "desc",
            "details",
            "dfn",
            "dialog",
            "div",
            "dl",
            "dt",
            "ellipse",
            "em",
            "embed",
            "feBlend",
            "feColorMatrix",
            "feComponentTransfer",
            "feComposite",
            "feConvolveMatrix",
            "feDiffuseLighting",
            "feDisplacementMap",
            "feDistantLight",
            "feDropShadow",
            "feFlood",
            "feFuncA",
            "feFuncB",
            "feFuncG",
            "feFuncR",
            "feGaussianBlur",
            "feImage",
            "feMerge",
            "feMergeNode",
            "feMorphology",
            "feOffset",
            "fePointLight",
            "feSpecularLighting",
            "feSpotLight",
            "feTile",
            "feTurbulence",
            "fieldset",
            "figcaption",
            "figure",
            "filter",
            "footer",
            "foreignObject",
            "form",
            "g",
            "h1",
            "h2",
            "h3",
            "h4",
            "h5",
            "h6",
            "head",
            "header",
            "hgroup",
            "hr",
            "html",
            "i",
            "iframe",
            "image",
            "img",
            "input",
            "ins",
            "kbd",
            "keygen",
            "label",
            "legend",
            "li",
            "line",
            "linearGradient",
            "link",
            "main",
            "map",
            "mark",
            "marker",
            "mask",
            "menu",
            "menuitem",
            "meta",
            "metadata",
            "meter",
            "mpath",
            "nav",
            "noindex",
            "noscript",
            "object",
            "ol",
            "optgroup",
            "option",
            "output",
            "p",
            "param",
            "path",
            "pattern",
            "picture",
            "polygon",
            "polyline",
            "pre",
            "progress",
            "q",
            "radialGradient",
            "rect",
            "rp",
            "rt",
            "ruby",
            "s",
            "samp",
            "script",
            "search",
            "section",
            "select",
            "set",
            "slot",
            "small",
            "source",
            "span",
            "stop",
            "strong",
            "style",
            "sub",
            "summary",
            "sup",
            "svg",
            "switch",
            "symbol",
            "table",
            "tbody",
            "td",
            "template",
            "text",
            "textarea",
            "textPath",
            "tfoot",
            "th",
            "thead",
            "time",
            "title",
            "tr",
            "track",
            "tspan",
            "u",
            "ul",
            "use",
            "var",
            "video",
            "view",
            "wbr",
            "webview"
          ]
        },
        {
          "type": "object",
          "properties": {
            "propTypes": {
              "x-kit-unsupported": "any has no JSON value contract.",
              "description": "Ignored by React."
            },
            "contextType": {
              "$ref": "#/definitions/shared1"
            },
            "defaultProps": {
              "type": "object",
              "properties": {},
              "additionalProperties": {
                "x-kit-unsupported": "any has no JSON value contract."
              }
            },
            "displayName": {
              "type": "string",
              "description": "Used in debugging messages. You might want to set it\nexplicitly if you want to display a different name for\ndebugging purposes."
            },
            "getDerivedStateFromProps": {
              "$ref": "#/definitions/shared1"
            },
            "getDerivedStateFromError": {
              "$ref": "#/definitions/shared1"
            }
          },
          "additionalProperties": false
        },
        {
          "$ref": "#/definitions/shared1"
        }
      ],
      "description": "Element type rendered by reveal; choose it when semantic HTML needs a different tag.",
      "default": "div"
    },
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the reveal; provide it when composing its body or slots."
    },
    "delay": {
      "type": "string",
      "description": "CSS entrance delay; use with `animate-enter-stagger` on a parent for a sequence."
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
  "x-kit-aria": true,
  "definitions": {
    "shared1": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
    }
  }
}
```

## Candidates

- `reveal/direct-utility` — Use the CSS class when no wrapper component is needed. (documented: Element p is outside the Kit catalog.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `as.propTypes` — any has no JSON value contract.
- `as.contextType` — Function/render prop requires application code; it is not a literal or binding.
- `as.defaultProps.*` — any has no JSON value contract.
- `as.getDerivedStateFromProps` — Function/render prop requires application code; it is not a literal or binding.
- `as.getDerivedStateFromError` — Function/render prop requires application code; it is not a literal or binding.
- `as` — Function/render prop requires application code; it is not a literal or binding.
