---
name: add-agent-action
description: Use when exposing a Kit component to agents, adding a defineAgentActions declaration or useAgentTarget adapter, or fixing agent readiness.
---

# Add an agent action

Agents act on components through declared actions plus a mounted target
adapter. See `skills/revido-kit/references/agent-actions.md` for the consumer
view.

## Steps

1. Declare portable actions in `<name>.actions.ts` next to the component, no IO
   and no handlers:

```ts
export const widgetActions = defineAgentActions("Widget", {
  "widget.set": {
    kind: "data", risk: "medium", reversible: true,
    describe: "Set the widget value.",
    args: { type: "object", properties: { value: { type: "string" } }, required: ["value"], additionalProperties: false },
  },
});
```

2. Register the live identity in an adapter with its own file,
   `src/agent/targets/<name>.tsx`, exported from `src/agent/targets/index.ts` and
   `src/agent/index.ts`. Pass the declaration: a misspelt action or argument is
   then a type error.

```tsx
useAgentTarget(widgetActions, instanceId, {
  target: { record: { type: "project", id }, field: "status" },
  version,
  actions: { "widget.set": ({ value }, context) => apply(value, context) },
});
```

3. Return `{ status: "applied" }` or `{ status: "rejected", reason }`; never
   throw for expected failures. Validate the target and version first.
4. Keep app code in charge: authorization, persistence and policy run through
   `AgentBridge` (`onCommand`, `onResult`, `policy`).
5. Document props, examples and keyboard guidance in the examples file.
6. Regenerate and check readiness:

```bash
pnpm build:docs
grep "Widget" src/generated/agent-readiness.md
pnpm test src/manifest/readiness.test.ts
pnpm typecheck
```

## Readiness levels

- `documented` - has docs but no valid candidate tree yet.
- `composable` - can be placed in a tree, no declared action.
- `agent-actionable` - declared action, target adapter, documented props and
  examples, keyboard guidance, supported required props and a valid candidate.

## Done when

- The action name is stable, namespaced (`component.verb`) and constrained.
- Stale or wrong-target commands are rejected, not applied.
- Data-changing actions default to proposing, not applying.
