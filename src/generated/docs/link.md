# Link

> Inline text link through the Kit router; external URLs open in a new tab with ↗.

- Status: **stable**
- Category: Navigation
- Import: `import { Link } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/link

Inline text navigation. In-app hrefs go through the Kit router (client-side
in Next via NextKitProvider); external links open in a new tab with a ↗.

Use in text, tables and metadata. Not for actions (use `Button`) or
navigation that should look like a button (use `<Button href>`).

## When to use

- Navigation inside text, tables and metadata.
- Links to external docs or client sites.

## When not to use

- Actions — use Button.
- Navigation that should look like a button — use <Button href>.

## Keyboard

- Tab — focus
- Enter — follow

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  | Content rendered inside the link; provide it when composing its body or slots. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `external` | `boolean` |  | Opens in a new tab with `rel="noopener noreferrer"` and a ↗ icon. Defaults to true for absolute `http(s)://` hrefs. |
| `size` | `"body" \| "inherit" \| "label" \| "lg" \| "md" \| "sm" \| "xs"` | `"inherit"` | Type scale; `inherit` follows the surrounding text and `label` matches a field `<Label>`. |
| `underline` | `boolean` | `true` | Show the animated underline. Set to false for wordmarks and labelled navigation. |
| `variant` | `"default" \| "subtle"` | `"default"` | `default` cobalt text; `subtle` secondary text for dense UI and metadata. |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `download` | `boolean \| string` |  | Causes the browser to download the linked URL. A string may be provided to suggest a file name. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#download). |
| `href` | `string` |  | A URL to link to. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#href). |
| `hrefLang` | `string` |  | Hints at the human language of the linked URL. See[MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#hreflang). |
| `isDisabled` | `boolean` |  | Whether the link is disabled. |
| `onPress` | `((e: PressEvent) => void)` |  | Handler that is called when the press is released over the target. |
| `ping` | `string` |  | A space-separated list of URLs to ping when the link is followed. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#ping). |
| `referrerPolicy` | `HTMLAttributeReferrerPolicy` |  | How much of the referrer to send when following the link. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#referrerpolicy). |
| `rel` | `string` |  | The relationship between the linked resource and the current page. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel). |
| `render` | `((props: DetailedHTMLProps<LinkWithRequiredHref, HTMLAnchorElement> \| DetailedHTMLProps<HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>, renderProps: LinkR…` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Note: You can check if `'href' in props` in order to tell whether to render an `<a>` element. Requirements: - You must render the expected element type (e.g. if `<a>` is expected, you cannot render a `<button>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `routerOptions` | `undefined` |  | Options for the configured client side router. |
| `target` | `HTMLAttributeAnchorTarget` |  | The target window for the link. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#target). |

## Examples

### Variants

Shows variants with Link. Use it for navigation inside text, tables and metadata.

Usage fragment · Supply the application values shown below.

```tsx
<Link href="/team/ana">Ana</Link>
<Link variant="subtle" href="/projects/42">Website redesign</Link>
```

### External

Absolute URLs get target=_blank, rel=noopener noreferrer and ↗.

Usage fragment · Supply the application values shown below.

```tsx
<Link href="https://react-spectrum.adobe.com/react-aria/">React Aria docs</Link>
```

### Label size

`size="label"` matches <Label>, so a link can sit inline next to a field label.

Usage fragment · Supply the application values shown below.

```tsx
<Label htmlFor="password">Password</Label>
<Link size="label" href="/forgot-password">Forgot password?</Link>
```

## Tokens

- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [Button](https://kit.revido.co/components/button.md)
- [Breadcrumbs](https://kit.revido.co/components/breadcrumbs.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the link; provide it when composing its body or slots."
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle"
      ],
      "description": "`default` cobalt text; `subtle` secondary text for dense UI and metadata.",
      "default": "default"
    },
    "size": {
      "type": "string",
      "enum": [
        "body",
        "inherit",
        "label",
        "lg",
        "md",
        "sm",
        "xs"
      ],
      "description": "Type scale; `inherit` follows the surrounding text and `label` matches a field `<Label>`.",
      "default": "inherit"
    },
    "underline": {
      "type": "boolean",
      "description": "Show the animated underline. Set to false for wordmarks and labelled navigation.",
      "default": true
    },
    "external": {
      "type": "boolean",
      "description": "Opens in a new tab with `rel=\"noopener noreferrer\"` and a ↗ icon.\nDefaults to true for absolute `http(s)://` hrefs."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "href": {
      "type": "string"
    },
    "target": {
      "type": "string"
    },
    "rel": {
      "type": "string"
    },
    "isDisabled": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `link/variants#default` — Shows variants with Link. Use it for navigation inside text, tables and metadata.
- `link/variants#subtle` — Shows variants with Link. Use it for navigation inside text, tables and metadata.
- `link/external` — Absolute URLs get target=_blank, rel=noopener noreferrer and ↗.
- `link/label-size#label` — `size="label"` matches <Label>, so a link can sit inline next to a field label.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
