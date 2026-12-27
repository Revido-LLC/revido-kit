---
"@revido/kit": minor
---

`AgentBridge`, `KitRenderer` and the compose adapters no longer bring the whole component manifest into your app: they default to small generated ones with only what they read. If you pass the Kit's own `manifest` to `AgentBridge` or `KitRenderer`, remove that prop: it still works, but then your app ships both. For components or actions of your own, use `extendManifest(runtimeManifest, [...])` with the new `runtimeManifest` from `@revido/kit/compose`, or `agentManifest` from `@revido/kit/agent`; `extendManifest` now takes any of the three.

`useAgentTarget` also takes the declaration from `defineAgentActions` instead of a component name. Action names and handler arguments are then type-checked, so a misspelt action no longer waits until run time. Existing calls keep working.
