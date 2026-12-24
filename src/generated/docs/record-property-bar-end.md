# RecordPropertyBarEnd

> Inline property-bar group for progress or a compact summary, immediately after the chips.

- Status: **stable**
- Category: Overlays
- Import: `import { RecordPropertyBarEnd } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/record-property-bar-end

Inline property-bar group for progress or a compact summary, immediately after the chips.

## When to use

- Use RecordPropertyBarEnd in RecordDrawer.

## When not to use

- Use RecordDrawer for the full pattern.

## Keyboard

- J / K or ↓ / ↑ — next / previous record, after saving edits.
- Enter or ⌘Enter — expand; Escape — collapse, then close.
- Tab — properties and actions; editing fields keep their own keys.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content rendered inside the record property bar end; provide it when composing its body or slots. |

See [RecordDrawer](https://kit.revido.co/components/record-drawer.md) for the complete composition.

## Examples

### Record inside another panel

Shows RecordPropertyBarEnd in the RecordDrawer pattern. Use it when composing that part of RecordDrawer.

Usage fragment · Supply the application values shown below.

```tsx
<RecordDrawer embedded isOpen onOpenChange={setOpen} recordType="feature" title="Client portal launch">
  <RecordPropertyBarEnd>5 of 8 tasks done</RecordPropertyBarEnd>
  <RecordSection title="Scope">Invoices, files and updates in one place.</RecordSection>
  <RecordDecisionBar tone="info" message="Harbor Studio approved the design." />
  <RecordCommentStream items={[]} composer="Comments open when the build starts." />
  <RecordFooter primary={{ label: "Start build", onPress: startBuild }} />
</RecordDrawer>
```

## Tokens

- `--record-drawer-width` — Record peek with a main column and property rail. (clamp(560px, 62vw, 880px))
- `--record-drawer-width-md` — Medium record peek with stacked properties. (clamp(420px, 48vw, 640px))
- `--record-drawer-width-sm` — Compact record peek; constrained to the viewport. (clamp(320px, 38vw, 480px))
- `--background-canvas` — App shell behind the inset panel: sidebar and outer frame. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [Peek](https://kit.revido.co/components/peek.md)
- [EditableTitle](https://kit.revido.co/components/editable-title.md)
- [PropertySelect](https://kit.revido.co/components/property-select.md)
- [Disclosure](https://kit.revido.co/components/disclosure.md)
- [ProgressPill](https://kit.revido.co/components/progress-pill.md)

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
      "description": "Content rendered inside the record property bar end; provide it when composing its body or slots."
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

## Candidates

- `record-property-bar-end/record-inside-another-panel` — Set embedded when the surface around it already owns focus and closing.
