# AuthSplitLayout

> Branded split sign-in frame: a brand panel (logo, tagline, small print) beside the form; a top band with the logo and utilities on phones.

- Status: **beta**
- Category: Layout
- Import: `import { AuthSplitLayout } from "@revido/kit";`
- Live docs: /design/components/auth-split-layout

Split sign-in frame for branded and white-label apps: a brand panel (logo, tagline, small
print) on the brand colour beside the form. On wide screens the panel is a column as high as
the viewport, and its content stays in view while a long form scrolls the page. On phones it
collapses to a compact top band with the logo and the utilities (language switch). The form
side owns the h1, a readable column width and the spacing between title, form and footer.

Use for sign-in, sign-up and recovery when the product or tenant brand should lead. For a
quiet, unbranded frame use `AuthLayout`; inside an authenticated shell use `Page`.

## When to use

- Sign-in, sign-up and recovery of branded or white-label apps, where the tenant's colour and logo lead.
- Signed-out pages that need a language switch on every width.

## When not to use

- A quiet, unbranded sign-in — use AuthLayout.
- Authenticated pages inside a sidebar shell — use Page.

## Keyboard

- The layout adds no focus stop; Tab moves through the utilities, form controls and links.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `brand` (required) | `ReactNode` |  | Logo or product/tenant mark. Shown in the brand panel on wide screens and in the top band on phones. |
| `title` (required) | `ReactNode` |  | Page heading on the form side. The layout renders the page's single h1. |
| `brandFooter` | `ReactNode` |  | Small print at the bottom of the brand panel (copyright). Wide screens only. |
| `brandTone` | `"primary" \| "muted"` | `"primary"` | `primary` (default): the brand colour. `muted`: a quiet surface while the brand is unknown or loading. |
| `description` | `ReactNode` |  | One line under the heading that explains the current step. |
| `footer` | `ReactNode` |  | Links and small print under the form, centred ("No account yet? Create account", terms). |
| `notice` | `ReactNode` |  | A notice above everything on the form side (a preview or impersonation mode). |
| `tagline` | `ReactNode` |  | The panel's message (a tagline and a short paragraph). Wide screens only. |
| `utilities` | `ReactNode` |  | Utilities such as a language or theme switch. On phones they sit in the brand band next to the logo; from `lg` they sit at the top of the form side. Rendered once per placement. |
| `width` | `"form" \| "reading"` | `"form"` | `form` (default): a narrow form column. `reading`: a wider column for legal or long text. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Sign in

Brand panel with logo, tagline and small print; a utility (language switch) and links under the form.

Usage fragment · Supply the application values shown below.

```tsx
<AuthSplitLayout
  title="Sign in"
  description="Welcome back."
  brand={<img src={logoUrl} alt={tenant.name} />}
  tagline={<p>Ship smarter.</p>}
  brandFooter={`© ${year} ${tenant.name}`}
  utilities={<LanguageSwitch />}
  footer={<span>No account yet? <Link href="/signup">Create account</Link></span>}
>
  <SignInForm />
</AuthSplitLayout>
```

### Brand loading

`brandTone="muted"` keeps the panel's size on a quiet surface while the tenant's brand is unknown.

Usage fragment · Supply the application values shown below.

```tsx
<AuthSplitLayout title="Sign in" brand={<Skeleton className="h-(--size-step-8) w-(--size-step-40)" />} brandTone="muted">…</AuthSplitLayout>
```

### Reading column

`width="reading"` widens the column for terms and other long text; the page scrolls while the panel stays in view.

Usage fragment · Supply the application values shown below.

```tsx
<AuthSplitLayout title="Terms and conditions" brand={logo} width="reading">{terms}</AuthSplitLayout>
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [AuthLayout](/design/components/auth-layout.md)
- [TextField](/design/components/text-field.md)
- [Button](/design/components/button.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `description`, `brand`, `tagline`, `brandFooter`, `utilities`, `notice`, `footer`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "x-kit": "node",
      "description": "Page heading on the form side. The layout renders the page's single h1."
    },
    "description": {
      "x-kit": "node",
      "description": "One line under the heading that explains the current step."
    },
    "brand": {
      "x-kit": "node",
      "description": "Logo or product/tenant mark. Shown in the brand panel on wide screens and in the top band on phones."
    },
    "tagline": {
      "x-kit": "node",
      "description": "The panel's message (a tagline and a short paragraph). Wide screens only."
    },
    "brandFooter": {
      "x-kit": "node",
      "description": "Small print at the bottom of the brand panel (copyright). Wide screens only."
    },
    "utilities": {
      "x-kit": "node",
      "description": "Utilities such as a language or theme switch. On phones they sit in the brand band next to\nthe logo; from `lg` they sit at the top of the form side. Rendered once per placement."
    },
    "notice": {
      "x-kit": "node",
      "description": "A notice above everything on the form side (a preview or impersonation mode)."
    },
    "footer": {
      "x-kit": "node",
      "description": "Links and small print under the form, centred (\"No account yet? Create account\", terms)."
    },
    "brandTone": {
      "type": "string",
      "enum": [
        "primary",
        "muted"
      ],
      "description": "`primary` (default): the brand colour. `muted`: a quiet surface while the brand is unknown or loading.",
      "default": "primary"
    },
    "width": {
      "type": "string",
      "enum": [
        "form",
        "reading"
      ],
      "description": "`form` (default): a narrow form column. `reading`: a wider column for legal or long text.",
      "default": "form"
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
  "x-kit-aria": true,
  "required": [
    "title",
    "brand"
  ]
}
```

## Candidates

- `auth-split-layout/sign-in` — Brand panel with logo, tagline and small print; a utility (language switch) and links under the form. (documented: Prop brand is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
