# RecordDrawer

> A non-modal record peek with editable title, property chips, comments, child sections and a responsive property rail.

- Status: **beta**
- Category: Overlays
- Import: `import { RecordDrawer, RecordPropertyBarEnd, RecordSection, RecordDecisionBar, RecordFooter, RecordCommentStream, usePendingEdits, useRecordPendingEdits } from "@revido-llc/kit";`
- Live docs: /design/components/record-drawer

Non-modal record layout on Peek. Use Sheet for modal forms unrelated to a record.

## When to use

- Inspect and edit a work item while keeping the list or board usable.
- Create a record with the same property and section anatomy.

## When not to use

- Unrelated modal forms: use Sheet.
- Long documents without record properties: use a document page.

## Keyboard

- J / K or ↓ / ↑ — next / previous record, after saving edits.
- Enter or ⌘Enter — expand; Escape — collapse, then close.
- Tab — properties and actions; editing fields keep their own keys.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  |  |
| `isOpen` (required) | `boolean` |  |  |
| `onOpenChange` (required) | `(open: boolean) => void` |  |  |
| `recordType` (required) | `string` |  |  |
| `title` (required) | `ReactNode` |  |  |
| `actions` | `RecordAction[]` |  |  |
| `aria-label` | `string` |  |  |
| `banner` | `ReactNode` |  |  |
| `breadcrumb` | `ReactNode` |  |  |
| `comments` | `ReactNode` |  |  |
| `expanded` | `boolean` |  |  |
| `footer` | `ReactNode` |  |  |
| `mode` | `"view" \| "create"` | `"view"` |  |
| `navigation` | `RecordNavigation` |  |  |
| `onBack` | `(() => void)` |  |  |
| `onExpandedChange` | `((expanded: boolean) => void)` |  |  |
| `propertyBar` | `ReactNode` |  |  |
| `rail` | `ReactNode` |  |  |
| `size` | `"sm" \| "md" \| "record"` | `"record"` |  |
| `titleAccessory` | `ReactNode` |  |  |

## Examples

### A complete feature

Comments first, editable property chips, tasks and a quiet property rail. The page stays usable behind it.

```tsx
<RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="feature" title={<EditableTitle value={title} onChange={setTitle} />} titleAccessory={<Badge tone="primary">In progress</Badge>} propertyBar={properties} comments={comments} rail={rail}>
  <RecordSection title="Tasks" count={3}>{tasks}</RecordSection>
</RecordDrawer>
```

### Create a feature

The title receives focus. A clear footer explains when creation becomes available.

```tsx
<RecordDrawer isOpen={open} onOpenChange={setOpen} mode="create" recordType="feature" title={<EditableTitle mode="input" value={title} onChange={setTitle} />} footer={<RecordFooter primary={{ label: "Create feature", onPress: create, isDisabled: !title.trim(), disabledReason: "Give the feature a title." }} cancel={{ onPress: close }} />}>{description}</RecordDrawer>
```

### Compact peek

Rail groups stack beneath the main column; the title keeps two lines instead of truncating early.

```tsx
<RecordDrawer size="sm" isOpen={open} onOpenChange={setOpen} recordType="feature" title={title} rail={rail}>{description}</RecordDrawer>
```

### Shared with a client

Shared discussion and project context, with internal comments and team actions omitted.

```tsx
<RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="feature" title={<EditableTitle disabled value={title} onChange={setTitle} />} comments={sharedComments} propertyBar={readOnlyProperties} rail={rail}>{description}</RecordDrawer>
```

## Tokens

- `--record-drawer-width` — Record peek with a main column and property rail. (clamp(560px, 62vw, 880px))
- `--record-drawer-width-md` — Medium record peek with stacked properties. (clamp(420px, 48vw, 640px))
- `--record-drawer-width-sm` — Compact record peek; constrained to the viewport. (clamp(320px, 38vw, 480px))
- `--background-canvas` — App shell behind the inset panel: sidebar and outer frame. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [Peek](/design/components/peek.md)
- [EditableTitle](/design/components/editable-title.md)
- [PropertySelect](/design/components/property-select.md)
- [Disclosure](/design/components/disclosure.md)
- [ProgressPill](/design/components/progress-pill.md)
