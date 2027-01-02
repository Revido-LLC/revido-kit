# Compose: `@revido/kit/compose`

Optional composition surface for rendering AI-authored pages from `PageSpec`
JSON. The core entry never imports it; apps that only render hand-written
screens do not need it.

```ts
import { KitRenderer, validateSpec, composePage } from "@revido/kit/compose";
import { manifest } from "@revido/kit/manifest";
```

## Subpaths

| Import | Contents |
|---|---|
| `@revido/kit/compose` | `PageSpec` types, `validateSpec`, `KitRenderer`, `composePage`, `componentMap`, adapters |
| `@revido/kit/compose/validate-spec` | The validator alone (server-safe, no React) |
| `@revido/kit/compose/adapters` | `fromJsonRenderSpec`, `toJsonRenderSpec`, `fromA2UI` |
| `@revido/kit/compose/editor` | `editorComponentMap` for editor specs; loads editor peers lazily |

## PageSpec

A versioned, JSON-safe page graph: a flat element map, no executable code.

```json
{
  "kitVersion": "0.46.0",
  "schemaVersion": 1,
  "root": "root",
  "elements": {
    "root": { "type": "Card", "props": {}, "children": ["ring"] },
    "ring": { "type": "ProgressRing", "props": { "value": 18, "max": 25, "valueText": "18 / 25 seats" } }
  }
}
```

- `kitVersion` must equal `manifest.kitVersion` and `schemaVersion` must be `1`;
  a mismatch fails validation with the expected version.
- Each element has a registered `type`, a `props` object and optional
  `children` (ids), `slots` (named id or id list) and `on` (event actions).
- Props are literals, registered `IconName` strings or read-only bindings:
  `{ "$data": "record.name" }` or `{ "$state": "tab" }`. Functions, expressions,
  `RegExp`, `Date` and prototype keys are rejected.
- Actions are portable intent: `{ "action", "args", "target" }`. The consuming
  app authorizes and persists them through `onAction` / `actions` handlers.

## Validate

```ts
const result = validateSpec(manifest, spec, { limits: { maxElements: 500 } });
if (!result.ok) console.error(result.errors);
```

- Defaults: 500 elements, depth 32, 1 MB, and a timeout per compose decision.
- Errors carry `path`, `code`, `message`, optional `expected` and the owning
  `elementId`.
- `incomplete` means a part that cannot do its work: a field without a name, state without its handler, a list
  without an empty state, a dialog without a title. `expected` names the prop to add.
  Fix it before you save the page; `KitRenderer` still shows a saved page that has it.
- Otherwise validation checks JSON shape and graph only; apps authorize actions and
  supply bound data.

## Render

```tsx
<KitRenderer
  spec={spec}
  data={record}
  state={{ tab: "details" }}
  onAction={(command) => send(command)}
/>
```

- Unknown or invalid nodes render a placeholder instead of crashing; pass
  `renderPlaceholder` for localized app copy.
- `data` and `state` resolve bindings. `onAction` or the per-action `actions`
  map receives the validated command.

- The renderer knows every Kit component by itself. Pass `manifest` only for a
  vocabulary of your own: `extendManifest(runtimeManifest, [...])`, with
  `runtimeManifest` from `@revido/kit/compose` and `extendManifest` from
  `@revido/kit/manifest`. The complete `manifest` works too, but adds over a
  megabyte to the bundle.

## Compose with bounded decisions

`composePage({ manifest, candidates, prompt, decide, limits, signal })` offers
only manifest candidates and asks `decide(question)` for ids from the offered
choices. It returns `{ spec, stopReason }`; `stopReason` is `complete`,
`invalid_id`, `timeout`, `error`, `aborted`, `limit`, `no_candidates` or
`invalid_candidate`. There is no model SDK and no IO inside the Kit.

## Rules

- JSON only. No functions, class instances or render props - put formatted
  strings in props (`valueText`, `caption`) instead of `valueFormatter`.
- Keep the element map flat; slots and children reference ids.
- Pin `kitVersion` to the installed Kit and regenerate specs after upgrades.
- Validate on the server and render on the client with the same manifest.
