# Agent actions: `@revido/kit/agent`

Exposes mounted Kit components as agent targets: portable action declarations,
validated commands, and adapters that register the live instance.

```ts
import { AgentBridge, defineAgentActions, useAgentTarget, validateCommand } from "@revido/kit/agent";
```

## Declare actions with `defineAgentActions`

```ts
export const tabsActions = defineAgentActions("Tabs", {
  "tabs.select": {
    kind: "view",
    risk: "low",
    reversible: true,
    describe: "Select one tab by id.",
    args: { type: "object", properties: { id: { type: "string" } }, required: ["id"], additionalProperties: false },
  },
});
```

Each action needs a constrained JSON schema (`type`, `$ref`, `anyOf`, `oneOf`
or `enum`/`const`), a `kind` (`data` or `view`), a `risk` (`low`, `medium`,
`high`, `destructive`), `reversible` and a short `describe`. The declaration
performs no IO and registers no handler.

## Register the mounted target with `useAgentTarget`

```tsx
useAgentTarget("Tabs", instanceId, {
  target: { view: "record-tabs" },
  version,
  actions: { "tabs.select": (args, context) => setTab(args.id) },
});
```

- `target` identifies the record field or view instance; `version` lets the
  runtime reject stale commands.
- Handlers return `{ status: "applied" }` or `{ status: "rejected", reason }`;
  do not throw for expected failures.
- Wrap the app in `AgentBridge` to activate local delivery. Apps own
  authorization and persistence through `onCommand` / `onResult`; `policy`
  decides apply, propose, require approval or deny. Destructive actions always
  require approval.
- `useAgentBridge()` returns the nearest bridge (`run(command)`), if any.

## Validate commands

```ts
const checked = validateCommand(manifest, input);
if (checked.ok) await runtime.run(checked.command);
```

`validateCommand` checks the command against the manifest: component, action,
args schema, target shape and version. Use `agentCommandSchema` for the JSON
shape when you build your own tooling.

## Readiness

`src/generated/agent-readiness.md` lists each component as `documented`,
`composable` or `agent-actionable`. To make a component agent-actionable it
needs all of:

1. A declared agent action and a target adapter (`useAgentTarget`).
2. Documented Kit props and examples, including keyboard guidance.
3. Supported required props (no unsettable functions or unknown types).
4. A valid candidate tree that validates as a `PageSpec`.

Check the entry after `pnpm build:docs`, and keep
`src/manifest/readiness.test.ts` green.

## Rules

- Declare only actions the component can really perform; no invented ones.
- Keep args JSON-safe and constrained; never accept free-form code.
- Reject stale or wrong-target commands instead of applying them.
- Prefer proposing over applying for data-changing actions.
