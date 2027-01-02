# AuthLayout

> Responsive sign-in and setup frame with readable form widths and consistent spacing between panels.

- Status: **beta**
- Category: Layout
- Import: `import { AuthLayout } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/auth-layout

Responsive frame for sign-in, recovery and workspace setup outside an app
shell. Owns readable widths, heading hierarchy and the gap between form
panels, including conditional error/choice panels. Keep product copy and
authentication in the app. Use Page inside an authenticated app shell.

## When to use

- Sign-in, account recovery and workspace setup outside the application shell.
- Flows with a conditional workspace chooser, error and form panel.

## When not to use

- Authenticated pages inside a sidebar shell — use Page.
- Dialogs or cards — they already have a containing surface.

## Keyboard

- The layout adds no focus stop; Tab moves through the supplied form controls and links.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `ReactNode` |  | Page heading: the page's single h1, unless `headingLevel` says otherwise. |
| `aside` | `ReactNode` |  | Optional supporting content, visible beside the form on wide screens. Only with the `split` layout. |
| `description` | `ReactNode` |  | Explain the current step, rather than repeating general product copy. |
| `eyebrow` | `ReactNode` |  | Short context above the heading, such as “Get started”. |
| `footer` | `ReactNode` |  | Optional reassurance or legal links below the content. Stays at the bottom of a layout that is as high as the screen: `className="min-h-dvh"`. |
| `header` | `ReactNode` |  | Product identity and utilities, such as a theme switch. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `1` | Title level. Use 2–6 when embedding the layout inside another page. An embedded layout is a plain div; keep it inside that page's main. |
| `layout` | `"split" \| "centered"` | `"split"` | `split` (default) puts the title beside the content on wide screens. `centered` keeps both in one column in the middle at every width, for a short form without an `aside`. |
| `verticalAlign` | `"center" \| "top"` | `"center"` | Where the title and content stand when the layout is higher than they are, as with `className="min-h-dvh"`. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { AuthLayout, TextField, Button } from "@revido/kit";

export function Example() {
  return (
    <AuthLayout title="Sign in" description="Use your work email." layout="centered">
      <TextField label="Email" type="email" />
      <Button type="submit">Continue</Button>
    </AuthLayout>
  );
}
```

## Examples

### Sign in

Shows sign in with AuthLayout. Use it for sign-in, account recovery and workspace setup outside the application shell.

Usage fragment · Supply the application values shown below.

```tsx
<AuthLayout title="Welcome back" eyebrow="Sign in" description="Continue to your workspace." header={<Brand />} footer={<PrivacyLinks />}>
  <SignInCard />
</AuthLayout>
```

### Centered

`layout="centered"` keeps the title and the form in one column in the middle at every width, for a short form with nothing beside it.

Usage fragment · Supply the application values shown below.

```tsx
<AuthLayout layout="centered" title="Check your email" description="Enter the address you signed up with." header={<Brand />}>
  <EmailForm />
</AuthLayout>
```

### Multiple setup panels

The content column owns the gap even when chooser and error panels appear conditionally. Product authentication and workspace data stay in the app.

Usage fragment · Supply the application values shown below.

```tsx
<AuthLayout title="Choose your workspace" description="Open an existing workspace or create a new one.">
  <WorkspaceChooser />
  {error ? <Callout tone="danger">{error}</Callout> : null}
  <CreateWorkspaceCard />
</AuthLayout>
```

## Tokens

- `--background-canvas` — App shell behind the inset panel: sidebar and outer frame. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))

## Related

- [Card](https://kit.revido.co/components/card.md)
- [TextField](https://kit.revido.co/components/text-field.md)
- [Button](https://kit.revido.co/components/button.md)
- [Page](https://kit.revido.co/components/page.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `eyebrow`, `description`, `header`, `aside`, `footer`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "x-kit": "node",
      "description": "Page heading: the page's single h1, unless `headingLevel` says otherwise."
    },
    "headingLevel": {
      "type": "number",
      "enum": [
        1,
        2,
        3,
        4,
        5,
        6
      ],
      "description": "Title level. Use 2–6 when embedding the layout inside another page. An embedded layout is a plain div; keep it inside that page's main.",
      "default": 1
    },
    "eyebrow": {
      "x-kit": "node",
      "description": "Short context above the heading, such as “Get started”."
    },
    "description": {
      "x-kit": "node",
      "description": "Explain the current step, rather than repeating general product copy."
    },
    "header": {
      "x-kit": "node",
      "description": "Product identity and utilities, such as a theme switch."
    },
    "layout": {
      "type": "string",
      "enum": [
        "split",
        "centered"
      ],
      "description": "`split` (default) puts the title beside the content on wide screens. `centered` keeps both in one column in the middle\nat every width, for a short form without an `aside`.",
      "default": "split"
    },
    "verticalAlign": {
      "type": "string",
      "enum": [
        "center",
        "top"
      ],
      "description": "Where the title and content stand when the layout is higher than they are, as with `className=\"min-h-dvh\"`.",
      "default": "center"
    },
    "aside": {
      "x-kit": "node",
      "description": "Optional supporting content, visible beside the form on wide screens. Only with the `split` layout."
    },
    "footer": {
      "x-kit": "node",
      "description": "Optional reassurance or legal links below the content. Stays at the bottom of a layout that is as high as the screen: `className=\"min-h-dvh\"`."
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "title"
  ]
}
```

## Candidates

- `auth-layout/sample` — A short, complete AuthLayout.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
